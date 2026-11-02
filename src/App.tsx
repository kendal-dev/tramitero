import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { TramiteProvider } from './context/TramiteContext'
import { Dashboard } from './views/Dashboard'
import { NuevoTramite } from './views/NuevoTramite'
import { DetalleTramite } from './views/DetalleTramite'

export default function App() {
  return (
    <TramiteProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/nuevo" element={<NuevoTramite />} />
            <Route path="/tramite/:id" element={<DetalleTramite />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </TramiteProvider>
  )
}
