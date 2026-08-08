import { Router } from 'express';
import { fetchEmails } from '../services/emailService';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const messages = await fetchEmails();
    return res.json({ success: true, data: messages });
  } catch (err: any) {
    console.error('IMAP error:', err);
    return res.status(500).json({ error: err.message || 'Failed to fetch emails.' });
  }
});

export default router;
