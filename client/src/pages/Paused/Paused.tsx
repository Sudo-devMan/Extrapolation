
import { MessageCircle } from 'lucide-react'

export default function() {
	return <div className="p-5 text-center w-full h-screen flex justify-center items-center flex-col">
		<h1 className="uppercase font-extrabold mb-1 text-6xl sm:text-9xl archivo">we'll be back soon</h1>
		<i className="text-xsm">Currently working on a few things. Extrapolation will be live soon!</i>
		<a target="_blank" href="https://wa.me/27720727038" className="bg-green-600 mt-7 text-white px-4 py-2 rounded flex items-center justify-center gap-2">
            <MessageCircle size={20} /> 
            <span>I WAS HERE!</span>
        </a>
	</div>
}
