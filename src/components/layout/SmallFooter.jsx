"use client";

import Link from "next/link";
import Image from "next/image";
import { useUI } from '@contexts/UniShareContext';
import { Wordmark } from './header/headerKit';


export default function SmallFooter() {
  const { darkMode } = useUI();

  return (
    <footer className="py-5 bg-transparent relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-2">
          <span className={`text-base font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Powered by
          </span>
          <Link href="/" aria-label="UniShare home" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 relative">
              <Image
                src="/images/logos/logounishare1.png"
                alt=""
                width={28}
                height={28}
                className="w-full h-full object-contain"
              />
            </div>
            <Wordmark dark={darkMode} className="text-[21px]" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
