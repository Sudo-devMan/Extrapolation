
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";

export default function() {
	return <div className="p-5 text-center w-full h-screen flex justify-center items-center flex-col">
		<h1 className="uppercase font-extrabold mb-1 text-6xl sm:text-9xl archivo">we'll be back soon</h1>
		<i className="text-xsm">Currently working on a few things. Extrapolation will be live soon!</i>
		<a target="_blank" href="https://wa.me/27720727038" className="bg-green-600 mt-7 text-white p-2 rounded">
			<FontAwesomeIcon icon={faWhatsapp}/> I WAS HERE!
		</a>
	</div>
}
