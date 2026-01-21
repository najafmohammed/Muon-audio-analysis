import { useEffect } from 'react'
import { useEditorStore } from '@store/editorStore'
import './WelcomeModal.css'

export function WelcomeModal() {
  const show = useEditorStore(state => state.showWelcomeModal)
  const setShow = useEditorStore(state => state.setShowWelcomeModal)

  useEffect(() => {
    // Hide modal on spacebar press
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && show) {
        setShow(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [show, setShow])

  if (!show) return null

  return (
    <div className="welcome-modal-overlay">
      <div className="welcome-modal">
        <h2>Welcome to Muon</h2>
        <p>
          This is a fun little side project! Feel free to explore and send suggestions.
        </p>

        <ul style={{ textAlign: 'left', margin: '20px 0', paddingLeft: '20px', color: '#a0a0b0', fontSize: '13px', lineHeight: '1.8' }}>
          <li>🎵 <strong>Play/Pause:</strong> Hit <span className="welcome-highlight">Spacebar</span> to toggle audio.</li>
          <li>📁 <strong>Custom Audio:</strong> Click the file icon in the <em>Audio File</em> node.</li>
          <li>🖱️ <strong>Navigation:</strong> Drag nodes from the side palette.</li>
          <li>✨ <strong>Select:</strong> Shift-click to select multiple nodes.</li>
          <li>🔧 <strong>Menu:</strong> Right-click nodes or wires for options.</li>
        </ul>

        <p style={{ fontSize: '12px', color: '#666', marginTop: '16px' }}>
          💡 Tip: You can reopen this help menu anytime from the top-right corner [?]
        </p>

        <button 
          className="welcome-button"
          onClick={() => setShow(false)}
        >
          Got it!
        </button>
      </div>
    </div>
  )
}
