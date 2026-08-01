import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function Header({ title, pic }: { title: string, pic: string }) {
    const {user} = useAuth()
    return (
        <header className="flex items-center justify-between p-2">
            <h1 className="archivo text-3xl">{title}</h1>
            {
                user ?
                    <div className="border-3 rounded-full w-11">
                        <Link to={`/profile`} ><img className="right-0 rounded-full object-cover w-11 h-9" src={user.profilePicture} alt="Pi" width={30} /></Link>
                    </div>
                    :
                    <div className="border-3 rounded-full w-11">
                        <img className="right-0 rounded-full object-cover w-11 h-9" src={pic} alt="Pi" width={30} />
                    </div>
            }
        </header>
    )
}

export default Header
