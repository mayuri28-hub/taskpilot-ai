import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import { description,breakdown,productivity,history,provider } from '../controllers/aiController.js';
const router=Router();
router.use((req,res,next)=>{
  res.set('Cache-Control','private, no-store, no-cache, must-revalidate');
  next();
});
router.use(protect);
router.use(rateLimit({windowMs:60000,max:20,standardHeaders:true,legacyHeaders:false}));
router.get('/provider',provider);
router.post('/generate-description',description);
router.post('/breakdown-task',breakdown);
router.post('/productivity-suggestions',productivity);
router.get('/history',history);
export default router;
