import { Outlet } from 'react-router-dom'
import Header from '../pages/Home/components/Header'
import ScrollToTopButton from './ScrollToTopButton'

const AppLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Outlet />
      <ScrollToTopButton />
    </div>
  )
}

export default AppLayout
