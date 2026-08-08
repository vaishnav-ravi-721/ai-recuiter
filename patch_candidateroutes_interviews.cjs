const fs = require('fs');

let code = fs.readFileSync('server/routes/candidateRoutes.ts', 'utf8');

const additionalRoutes = `
// Rename interview
router.put('/:id/interviews/:interviewId/rename', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate || !candidate.interviews) return res.status(404).json({ error: 'Not found' });
    
    const interview = candidate.interviews.find((i) => i._id && i._id.toString() === req.params.interviewId);
    if (interview) {
      interview.title = req.body.title;
      await candidate.save();
      res.json(candidate);
    } else {
      res.status(404).json({ error: 'Interview not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to rename interview' });
  }
});

// Delete interview
router.delete('/:id/interviews/:interviewId', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate || !candidate.interviews) return res.status(404).json({ error: 'Not found' });
    
    candidate.interviews = candidate.interviews.filter((i) => !i._id || i._id.toString() !== req.params.interviewId);
    await candidate.save();
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete interview' });
  }
});
`;

code = code.replace("export default router;", additionalRoutes + "\nexport default router;");

fs.writeFileSync('server/routes/candidateRoutes.ts', code);
