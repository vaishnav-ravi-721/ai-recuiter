import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

export async function fetchEmails() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    console.warn('EMAIL_USER or EMAIL_PASSWORD is not configured. Returning mock emails list.');
    return [
      {
        id: 'mock-1',
        from: 'client@example.com',
        fromName: 'Jane Doe',
        subject: 'New Frontend Engineer Role',
        date: new Date(),
        snippet: 'Hi, we are looking for a senior frontend engineer with React experience...',
        body: '<p>Hi,</p><p>We are looking for a senior frontend engineer with React experience. Attached is the JD.</p>',
        attachments: []
      },
      {
        id: 'mock-2',
        from: 'candidate@example.com',
        fromName: 'John Smith',
        subject: 'Application for Frontend Engineer',
        date: new Date(Date.now() - 3600000),
        snippet: 'Hi, I would like to apply for the Frontend Engineer position. Attached is my resume...',
        body: '<p>Hi,</p><p>I would like to apply for the Frontend Engineer position. Attached is my resume.</p>',
        attachments: []
      }
    ];
  }

  const client = new ImapFlow({
    host: process.env.EMAIL_HOST || 'imap.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '993', 10),
    secure: true,
    auth: {
      user: process.env.EMAIL_USER || '',
      pass: process.env.EMAIL_PASSWORD || ''
    },
    logger: false
  });

  try {
    await client.connect();
    
    // Select inbox
    const lock = await client.getMailboxLock('INBOX');
    try {
      const messages = [];
      // Fetch latest 20 emails
      const searchStatus = await client.search({ all: true });
      const seqs = await client.fetch('1:*', { envelope: true, source: true }, { changedSince: 0n });
      
      const mailbox = client.mailbox;
      const totalMessages = (mailbox && typeof mailbox === 'object' && 'exists' in mailbox) ? (mailbox as any).exists : 0;
      const start = Math.max(1, totalMessages - 19);
      
      for await (const message of client.fetch(`${start}:*`, { envelope: true, source: true })) {
        try {
          const parsed = await simpleParser(message.source);
          
          const attachments = (parsed.attachments || []).map(att => ({
            filename: att.filename || 'unknown',
            contentType: att.contentType || 'application/octet-stream',
            size: att.size,
            content: att.content ? att.content.toString('base64') : ''
          })).filter(att => att.content !== '');
          
          messages.push({
            id: message.uid,
            from: parsed.from?.text || message.envelope.from?.[0]?.address || 'Unknown',
            fromName: parsed.from?.value?.[0]?.name || parsed.from?.text || 'Unknown',
            subject: parsed.subject || 'No Subject',
            date: parsed.date || message.envelope.date || new Date(),
            snippet: parsed.text ? parsed.text.substring(0, 150) + '...' : 'No content',
            body: parsed.html || parsed.textAsHtml || parsed.text || '',
            attachments: attachments
          });
        } catch (e) {
          console.error("Failed to parse message", e);
        }
      }
      
      // Sort descending
      messages.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      return messages;
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }
}
