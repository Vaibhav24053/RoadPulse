import 'dotenv/config';
import app from './app';

console.log('DEBUG - raw PORT env:', JSON.stringify(process.env.PORT));
console.log('DEBUG - all env keys with PORT:', Object.keys(process.env).filter(k => k.includes('PORT')));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 RoadPulse API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
