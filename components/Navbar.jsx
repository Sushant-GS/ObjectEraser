import React, { useState } from 'react'
import { HiMenu, HiX } from "react-icons/hi"

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="bg-dark-green shadow-lg font-poppins">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex-shrink-0">
            <h1 className="text-beige text-xl font-bold">Object Eraser</h1>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-4">
              <a href="#" className="nav-link">
                Home
              </a>
              <a href="#" className="nav-link">
                Upload
              </a>
              <a href="#" className="nav-link">
                Gallery
              </a>
              <a href="#" className="nav-link">
                About
              </a>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-sage hover:text-beige hover:bg-light-green focus:outline-none"
            >
              {isMenuOpen ? (
                <HiX className="h-6 w-6" />
              ) : (
                <HiMenu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`${isMenuOpen ? 'block' : 'hidden'} md:hidden`}>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <a href="#" className="nav-link block">
            Home
          </a>
          <a href="#" className="nav-link block">
            Upload
          </a>
          <a href="#" className="nav-link block">
            Gallery
          </a>
          <a href="#" className="nav-link block">
            About
          </a>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
