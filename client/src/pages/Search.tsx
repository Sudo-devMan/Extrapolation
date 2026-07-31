import { useEffect, useState, type SyntheticEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { fetchUploads, searchPaper } from "../config/functions"
import Header from "../components/Header"
import UploadCard from "../components/UploadCard"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons"

function Search() {
   const [searchParams] = useSearchParams()
    const [uploads, setUploads] = useState([])
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState<string | null>(searchParams.get('query'))
    const [searching, setSearching] = useState(false)
    const [msg, setMsg] = useState<{text: string, error: boolean}>({ text: '', error: false })

    const handleSearch = (e: SyntheticEvent) => {
        e.preventDefault()
        if (!search) return
        setSearching(true)
        searchPaper(search).then(d => {
            setUploads(d)
            setMsg({text: "If you want better results I suggest you search Lit or Pure instead of Math lit or Pure math. This is just a tip", error: false})
        }).catch(err => {
            setMsg({
                text: err.response.data.message ?? err.message, error: true
            })
        }).finally(() => {
            setSearching(false)
        })
    }

    


    useEffect(() => {
        document.title = `Extrapolation | Search = ${search}`
        // fetch uploads below (obvious comments ahh)
        if (!search) {
            setLoading(true)
            fetchUploads(undefined).then(u => {
                // console.log("Data: ", u?.data)
                setUploads(u?.data.uploads);
                setLoading(false)
                // console.log(uploads)
            }).catch(err => {
                setLoading(false)
                alert(err.message)
                console.log(err)
            })
        }

    }, [])
    return (
        <div>
            <Link to='/'>
                <Header title={`Search Plug`} pic="/extrapolation.png" />
            </Link>

            {
                loading && uploads.length === 0 ?
                    <div>LOADING...</div>
                    :
                    searching ? <div className="w-full h-60 flex items-center justify-center">
                        searching for <span className="text-blue-600">"{search}"</span>...
                    </div> :
                    <div>
                        <form onSubmit={handleSearch} className="p-2" method="post">
                            <input value={search ?? ''} onChange={(e) => setSearch(e.target.value)} placeholder="search..." className="bg-yellow-200 nutino focus:outline-none focus:ring-0 p-1 font-bold" type="text" name="search" />
                            <button className="bg-blue-200 active:bg-blue-300 text-md p-1 ml-1 font-bold" type="submit">
                                <FontAwesomeIcon icon={faMagnifyingGlass} />
                            </button>


                            {msg.text.length === 0? <p></p> : !msg.error? 
                            <div className="mt-2 bg-green-100 text-green-600 p-2 border-green-600 border-1 text-sm">
                                <span className="font-bold">Utlwa sefela: </span>{msg.text}
                            </div>
                            :
                            <div className="mt-2 bg-red-100 text-red-600 p-2 border-red-600 border-1 text-sm">
                                <span className="font-bold">Utlwa sefela: </span>{msg.text}
                            </div>}
                        </form>
                        {
                            uploads.length !== 0 ?
                                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 p-2">
                                    {uploads.map((upload, i) => {
                                        return <UploadCard key={i} upload={upload} bg='images/mathblackboard.jpg' />
                                    })}
                                </div>
                                :
                                <div className="flex flex-col items-center justify-center w-full h-80">
                                    <h1 className="nutino text-3xl">NO RESULTS FOR '{search}'</h1>
                                    <p>
                                        <em>
                                            If you have some material <Link className="underline decoration-blue-500 font-bold" to={'/upload'}>click here to upload.</Link>
                                        </em>
                                    </p>
                                </div>
                        }
                    </div>
            }
        </div>
    )
}

export default Search

