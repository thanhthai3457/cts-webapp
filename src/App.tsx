import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { useAuthStore } from './store/useStore'
import Login from './pages/Login'
import Home from './pages/Home'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'
import Sale from './pages/Sale'
import Support from './pages/Support'
import JapanTeam from './pages/JapanTeam'
import Warehouse from './pages/Warehouse'
import Accountant from './pages/Accountant'
import FeeCollection from './pages/FeeCollection'
import Assistant from './pages/Assistant'
import { RoutePath } from './types/routePath'
import theme from './styles/theme'

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
        <Route
          path={RoutePath.LOGIN}
          element={
            isAuthenticated ? <Navigate to={RoutePath.HOME} replace /> : <Login />
          }
        />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path={RoutePath.HOME} element={<Home />} />
          <Route path={RoutePath.SALE} element={<Sale />} />
          <Route path={RoutePath.SUPPORT} element={<Support />} />
          <Route path={RoutePath.JAPAN} element={<JapanTeam />} />
          <Route path={RoutePath.WAREHOUSE} element={<Warehouse />} />
          <Route path={RoutePath.ACCOUNTANT} element={<Accountant />} />
          <Route path={RoutePath.FEE} element={<FeeCollection />} />
          <Route path={RoutePath.ASSISTANT} element={<Assistant />} />
        </Route>
        <Route
          path="/"
          element={
            <Navigate to={isAuthenticated ? RoutePath.HOME : RoutePath.LOGIN} replace />
          }
        />
        <Route
          path="*"
          element={
            <Navigate to={isAuthenticated ? RoutePath.HOME : RoutePath.LOGIN} replace />
          }
        />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
