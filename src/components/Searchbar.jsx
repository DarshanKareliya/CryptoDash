import React from 'react'
import { Search } from "lucide-react";

function Searchbar() {
    return (
        <>
            <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input
                type="text"
                placeholder="Search by name or symbol..."
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white dark:bg-[#1e293b] text-gray-500 dark:text-gray-400 border-none rounded-xl py-3.5 pl-12 pr-4 outline-none focus:ring-2 ring-blue-500 text-sm"
            />
        </>
    )
}

export default Searchbar