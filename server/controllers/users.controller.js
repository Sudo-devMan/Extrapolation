import { paperRepo, userRepo } from '../data-source.js'
import { deleteFile, getFileUrl } from '../config/helpers.js'
import * as bcrypt from 'bcryptjs'

export const users = async(req, res) => {
  try {
    const userArray = await userRepo.find({ relations: { papers: true } })
    return res.status(200).json({success: true, message: 'Users fetched successfully', users: userArray  })
  } catch (err) {
    console.error(err)
    res.status(500).json({success: false, message: err.message  })
  }
}

export const user = async(req, res) => {
  const { userId } = req.params
  if (!userId) return res.status(400).json({ success: false, message: 'User id is required from the params' })

  try {
    const oneUser = await userRepo.findOne({where: { id: +userId}, relations: { papers: true }})
    const uploads = await paperRepo.find({ where: {user: {id: userId}}, relations: {documents: true, user: true} })
    if (!oneUser) return res.status(404).json({ success: false, message: `User of id ${userId} does not exist` })

    return res.status(200).json({success: true, message: 'User fetched successfully!', user: oneUser, uploads: uploads?uploads.reverse() : uploads  })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: err.message })
  }
}

export const editUser = async(req, res) => {
  let profilePicture = undefined

  const { email, username, bio, userType } = req.body

  try {
    const user = await userRepo.findOneBy({ email: req.user.email })
    if (!user) return res.status(404).json({ success: false, message: 'User does not exist' })

    if (req.file) {
      if (!req.file.mimetype.toLowerCase().includes('image')) {
        return res.status(400).json({success: false, message: 'Profile picture should be a picture!' })
      }

      if (user.profilePicture && !user.profilePicture.includes('default.png')) {
        await deleteFile(user.profilePicture)
      }

      profilePicture = getFileUrl(req.file)
    }

    if (email) { user.email = email }
    if (username) { user.username = username }
    if (profilePicture) { user.profilePicture = profilePicture }
    if (bio) { user.bio = bio }
    if (userType) { user.userType = userType }

    await userRepo.save(user)

    return res.status(200).json({success: true, message: 'User updated successfully!', user })
  } catch (err) {
    console.error(err)
    if (err.message.includes('userType')) {
      err.message = 'User type can be either Teacher or Student and not '.concat(userType)
    }
    res.status(500).json({ success: false, message: err.message })
  }
}

export const deleteUser = async(req, res) => {
  const { email } = req.user
  const {password} = req.body

  try {
    if (!email) return res.status(401).json({ success: false, message: "User not authorized" })
    if (!password) return res.status(401).json({ success: false, message: "User password is required to delete account" })
    const user = await userRepo.findOne({ where: { email }, relations: { papers: true } })
    if (!user) return res.status(404).json({ success: false, message: 'User does not exist' })

    const match = await bcrypt.compare(password, user.password)

    if (!match) return res.status(403).json({ success: false, message: "Request to delete account was denied! Wrong password was provided" })
    
    if (user.papers && user.papers.length > 0) {
      await paperRepo.remove(user.papers);
    }

    await userRepo.remove(user)

    if (user.profilePicture && !user.profilePicture.includes('default.png')) {
          await deleteFile(user.profilePicture)
        }

    return res.status(200).json({
      success: true,
      message: 'Successfully deleted user with email: '.concat(email)
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: err.message })
  }
}
