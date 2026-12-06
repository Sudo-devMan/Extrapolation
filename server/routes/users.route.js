
import { Router } from 'express'
import { upload } from '../config/multer.config.js'
import { users, user, editUser, deleteUser } from '../controllers/users.controller.js'
import { isAuthenticated } from '../middleware/auth.middleware.js'

const router = Router()

router.get('/', users)
router.get('/:userId', user)
router.use(isAuthenticated)
router.route('/').put(editUser).post(deleteUser)

export default router;

