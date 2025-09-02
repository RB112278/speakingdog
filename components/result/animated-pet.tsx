'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'

interface AnimatedPetProps {
  imageUrl: string
  dialogue: string
  isPlaying: boolean
  className?: string
}

export function AnimatedPet({ imageUrl, dialogue, isPlaying, className = '' }: AnimatedPetProps) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    
    if (isPlaying) {
      container.classList.add('speaking')
    } else {
      container.classList.remove('speaking')
    }
  }, [isPlaying])

  return (
    <div className={`relative ${className}`}>
      <style jsx>{`
        .pet-container {
          transition: all 0.3s ease;
        }
        
        .pet-container.speaking {
          animation: speakingBounce 0.6s ease-in-out infinite alternate;
        }
        
        @keyframes speakingBounce {
          0% { transform: scale(1) translateY(0px); }
          100% { transform: scale(1.02) translateY(-2px); }
        }
        
        .mouth-overlay {
          position: absolute;
          bottom: 20%;
          left: 50%;
          transform: translateX(-50%);
          width: 8px;
          height: 8px;
          background: #ff6b6b;
          border-radius: 50%;
          opacity: 0;
          transition: all 0.2s ease;
        }
        
        .pet-container.speaking .mouth-overlay {
          opacity: 0.7;
          animation: mouthMove 0.3s ease-in-out infinite alternate;
        }
        
        @keyframes mouthMove {
          0% { 
            transform: translateX(-50%) scaleY(1);
            height: 8px;
          }
          100% { 
            transform: translateX(-50%) scaleY(1.5);
            height: 12px;
          }
        }
        
        .speaking-indicator {
          position: absolute;
          top: -10px;
          right: -10px;
          width: 20px;
          height: 20px;
          background: #10b981;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: scale(0.8);
          transition: all 0.3s ease;
        }
        
        .pet-container.speaking .speaking-indicator {
          opacity: 1;
          transform: scale(1);
          animation: pulse 1s ease-in-out infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
      
      <div 
        ref={containerRef}
        className="pet-container relative bg-white/50 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden"
      >
        <div className="relative aspect-square">
          <Image
            src={imageUrl}
            alt="Your speaking pet"
            fill
            className={`object-cover transition-opacity duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
          />
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
              <div className="text-gray-400">Loading...</div>
            </div>
          )}
          
          {/* Animated mouth overlay for speaking effect */}
          <div className="mouth-overlay"></div>
          
          {/* Speaking indicator */}
          <div className="speaking-indicator">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM15.657 6.343a1 1 0 011.414 0A9.972 9.972 0 0119 12a9.972 9.972 0 01-1.929 5.657 1 1 0 11-1.414-1.414A7.971 7.971 0 0017 12a7.971 7.971 0 00-1.343-4.243 1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        
        {/* Subtle animated background when speaking */}
        {isPlaying && (
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 animate-pulse"></div>
        )}
      </div>
      
      {/* Sound waves animation */}
      {isPlaying && (
        <div className="absolute -right-8 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
          <div className="w-1 bg-purple-500 rounded-full animate-bounce" style={{height: '8px', animationDelay: '0s'}}></div>
          <div className="w-1 bg-purple-500 rounded-full animate-bounce" style={{height: '12px', animationDelay: '0.1s'}}></div>
          <div className="w-1 bg-purple-500 rounded-full animate-bounce" style={{height: '6px', animationDelay: '0.2s'}}></div>
          <div className="w-1 bg-purple-500 rounded-full animate-bounce" style={{height: '10px', animationDelay: '0.3s'}}></div>
        </div>
      )}
    </div>
  )
}