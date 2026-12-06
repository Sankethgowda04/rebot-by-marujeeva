import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';

admin.initializeApp();
const db = admin.firestore();

export const transferPoints = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in required.');
  }

  const senderUid = request.auth.uid;
  const recipientIdentifier = String(request.data?.recipientIdentifier ?? '').trim().toUpperCase();
  const amount = Math.floor(Number(request.data?.amount ?? 0));
  const note = String(request.data?.note ?? '').trim().slice(0, 140);
  const idempotencyKey = String(request.data?.idempotencyKey ?? '').trim();

  if (!recipientIdentifier || !idempotencyKey || !Number.isFinite(amount) || amount <= 0) {
    throw new HttpsError('invalid-argument', 'Valid recipient, positive whole amount, and idempotency key required.');
  }

  const byQr = await db.collection('users').where('qrToken', '==', recipientIdentifier).limit(1).get();
  const byId = byQr.empty
    ? await db.collection('users').where('rebotId', '==', recipientIdentifier).limit(1).get()
    : byQr;

  if (byId.empty) {
    throw new HttpsError('not-found', 'Recipient not found.');
  }

  const recipientDoc = byId.docs[0];
  const recipientUid = recipientDoc.id;

  if (recipientUid === senderUid) {
    throw new HttpsError('failed-precondition', 'Cannot transfer points to your own account.');
  }

  const lockRef = db.collection('idempotencyLocks').doc(`${senderUid}_${idempotencyKey}`);
  const senderRef = db.collection('users').doc(senderUid);
  const recipientRef = db.collection('users').doc(recipientUid);

  return db.runTransaction(async (tx) => {
    const lockSnap = await tx.get(lockRef);
    if (lockSnap.exists) {
      return { ok: true, deduplicated: true, message: 'Transfer already processed.' };
    }

    const [senderSnap, recSnap] = await Promise.all([tx.get(senderRef), tx.get(recipientRef)]);
    if (!senderSnap.exists || !recSnap.exists) {
      throw new HttpsError('not-found', 'User wallet record missing.');
    }

    const senderData = senderSnap.data()!;
    const recData = recSnap.data()!;

    if ((senderData.pointsBalance ?? 0) < amount) {
      throw new HttpsError('failed-precondition', 'Insufficient points balance.');
    }

    const now = new Date().toISOString();
    tx.set(lockRef, { createdAt: now, senderUid, recipientUid, amount });
    tx.update(senderRef, {
      pointsBalance: admin.firestore.FieldValue.increment(-amount),
      totalTransferred: admin.firestore.FieldValue.increment(amount),
    });
    tx.update(recipientRef, {
      pointsBalance: admin.firestore.FieldValue.increment(amount),
    });

    tx.set(db.collection('transactions').doc(), {
      userId: senderUid,
      counterpartyId: recipientUid,
      counterpartyName: recData.displayName ?? 'ReBot User',
      type: 'TRANSFER_SENT',
      delta: -amount,
      status: 'COMPLETED',
      note: note || `QR transfer to ${recData.displayName ?? recData.rebotId}`,
      idempotencyKey,
      createdAt: now,
    });

    tx.set(db.collection('transactions').doc(), {
      userId: recipientUid,
      counterpartyId: senderUid,
      counterpartyName: senderData.displayName ?? 'ReBot User',
      type: 'TRANSFER_RECEIVED',
      delta: amount,
      status: 'COMPLETED',
      note: note || `Received from ${senderData.displayName ?? senderData.rebotId}`,
      idempotencyKey,
      createdAt: now,
    });

    return { ok: true, message: `Transferred ${amount} pts to ${recData.displayName}.` };
  });
});

export const verifyRecyclingSubmission = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in required.');
  }

  const adminSnap = await db.collection('users').doc(request.auth.uid).get();
  if (!adminSnap.exists || adminSnap.data()?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Administrator privileges required.');
  }

  const submissionId = String(request.data?.submissionId ?? '').trim();
  const approve = Boolean(request.data?.approve);
  if (!submissionId) {
    throw new HttpsError('invalid-argument', 'submissionId is required.');
  }

  const subRef = db.collection('recyclingSubmissions').doc(submissionId);

  return db.runTransaction(async (tx) => {
    const subSnap = await tx.get(subRef);
    if (!subSnap.exists) {
      throw new HttpsError('not-found', 'Submission not found.');
    }

    const sub = subSnap.data()!;
    if (sub.status !== 'PENDING_VERIFICATION') {
      throw new HttpsError('failed-precondition', 'Submission already reviewed.');
    }

    const now = new Date().toISOString();
    if (!approve) {
      tx.update(subRef, { status: 'REJECTED', awardedPoints: 0, verifiedAt: now, verifiedBy: request.auth!.uid });
      return { ok: true, status: 'REJECTED' };
    }

    const userRef = db.collection('users').doc(sub.userId);
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) {
      throw new HttpsError('not-found', 'Submitting user not found.');
    }

    const userData = userSnap.data()!;
    const credit = Number(sub.awardedPoints ?? 0);
    const unlockReferral = !userData.firstRecyclingVerified && Boolean(userData.referredBy);
    const referralBonus = unlockReferral ? 30 : 0;

    tx.update(subRef, { status: 'APPROVED', verifiedAt: now, verifiedBy: request.auth!.uid });
    tx.update(userRef, {
      firstRecyclingVerified: true,
      pointsBalance: admin.firestore.FieldValue.increment(credit + referralBonus),
      totalEarned: admin.firestore.FieldValue.increment(credit + referralBonus),
    });

    tx.set(db.collection('transactions').doc(), {
      userId: sub.userId,
      type: 'RECYCLE_REWARD',
      delta: credit,
      status: 'COMPLETED',
      note: `Verified ${sub.materialType} at ${sub.machineName}`,
      idempotencyKey: `verify_${submissionId}`,
      createdAt: now,
    });

    if (referralBonus > 0) {
      tx.set(db.collection('transactions').doc(), {
        userId: sub.userId,
        type: 'REFERRAL_BONUS',
        delta: referralBonus,
        status: 'COMPLETED',
        note: 'First verified recycling referral milestone unlocked',
        idempotencyKey: `ref_${submissionId}`,
        createdAt: now,
      });
    }

    return { ok: true, status: 'APPROVED', credited: credit + referralBonus };
  });
});

export const redeemRewardItem = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in required.');
  }

  const uid = request.auth.uid;
  const rewardId = String(request.data?.rewardId ?? '').trim();
  if (!rewardId) {
    throw new HttpsError('invalid-argument', 'rewardId required.');
  }

  const userRef = db.collection('users').doc(uid);
  const rewardRef = db.collection('rewards').doc(rewardId);

  return db.runTransaction(async (tx) => {
    const [userSnap, rewardSnap] = await Promise.all([tx.get(userRef), tx.get(rewardRef)]);
    if (!userSnap.exists || !rewardSnap.exists) {
      throw new HttpsError('not-found', 'User or reward not found.');
    }

    const userData = userSnap.data()!;
    const reward = rewardSnap.data()!;

    if (!reward.active || (reward.stock ?? 0) <= 0) {
      throw new HttpsError('failed-precondition', 'Reward out of stock.');
    }
    if ((userData.pointsBalance ?? 0) < reward.pointsCost) {
      throw new HttpsError('failed-precondition', 'Insufficient points.');
    }

    const code = `MJ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const now = new Date().toISOString();

    tx.update(userRef, {
      pointsBalance: admin.firestore.FieldValue.increment(-reward.pointsCost),
      totalRedeemed: admin.firestore.FieldValue.increment(reward.pointsCost),
    });

    tx.update(rewardRef, {
      stock: admin.firestore.FieldValue.increment(-1),
    });

    tx.set(db.collection('redemptions').doc(), {
      userId: uid,
      rewardId,
      rewardTitle: reward.title,
      pointsSpent: reward.pointsCost,
      redemptionCode: code,
      redeemedAt: now,
    });

    tx.set(db.collection('transactions').doc(), {
      userId: uid,
      type: 'REWARD_REDEMPTION',
      delta: -reward.pointsCost,
      status: 'COMPLETED',
      note: `Redeemed ${reward.title} (${code})`,
      idempotencyKey: `redeem_${uid}_${rewardId}_${Date.now()}`,
      createdAt: now,
    });

    return { ok: true, redemptionCode: code };
  });
});
