import { db } from '@/server/db';
import { user } from '@/server/db/schema';

export default async (req, res) => {
  if (req.method === 'POST') {
    await db.insert(user).values({
      auth0UserId: req.body.auth0UserId,
      password: req.body.password,
    });

    return res.status(200).json({ success: true });
  }

  return res.status(200).json(await db.query.user.findMany());
};
