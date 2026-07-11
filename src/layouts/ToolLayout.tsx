import { Outlet } from "react-router-dom"

export default function ToolLayout() {
  return (
    <div className="container mx-auto py-4">
      <div className="bg-card shadow-sm rounded-lg border overflow-hidden">
        <Outlet />
      </div>
    </div>
  )
}
