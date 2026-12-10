"use client";

import { useState } from "react";
import Link from "next/link";
import { IoMenu } from "react-icons/io5";

export default function Header() {
    const [open, setOpen] = useState(false);

    return (
        <header className="relative overflow-x-clip py-4 bg-white dark:bg-black">
            <nav className="container mx-auto px-4 flex flex-wrap items-center justify-between">
                <figure className="flex items-center space-x-2">
                    <Link href="/"><img src="/images/dinmaegler-logo.png" alt="Logo" className="w-40 sm:w-60 h-auto" /></Link>
                </figure>
                <button
                    type="button"
                    className="md:hidden p-2 text-black dark:text-gray-400"
                    aria-label="Åbn menu"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    <IoMenu className="w-6 h-6" aria-hidden="true" />
                </button>
                <ul className={`${open ? "translate-x-0 visible" : "translate-x-full invisible"} absolute top-full right-0 w-max z-10 flex flex-col items-end text-right gap-4 py-4 px-6 bg-white dark:bg-black shadow-md transition-transform duration-300 md:static md:w-auto md:flex-row md:items-center md:text-left md:gap-8 md:p-0 md:shadow-none md:translate-x-0 md:visible`}>
                    <li>
                        <Link href="/boliger" className="text-l">
                            Boliger til salg
                        </Link>
                    </li>
                    <li>
                        <Link href="/#" className="text-l text-black hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                            Mæglere
                        </Link>
                    </li>
                    <li>
                        <Link href="/#" className="text-l text-black hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                            Mine favoritter
                        </Link>
                    </li>
                    <li>
                        <Link href="/#" className="text-l text-black hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                            Kontakt os
                        </Link>
                    </li>
                </ul>
            </nav>
        </header>
    );
}