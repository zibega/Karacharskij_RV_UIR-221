import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, Box } from '@mui/material';

// Контекст
import { FavoritesProvider } from './context/FavoritesContext';

// Компоненты
import Navbar from './components/Navbar';

// Страницы
import SmartSelection from './pages/SmartSelection';
import Catalog from './pages/Catalog';
import Manufacturers from './pages/Manufacturers';
import Categories from './pages/Categories';
import Favorites from './pages/Favorites';
import Product from './pages/Product';
import Login from './pages/Login';

// ИМПОРТ АДМИНКИ (То, чего не хватало)
import AdminDashboard from './pages/admin/AdminDashboard'; 

// Тема оформления (Industrial Security)
const theme = createTheme({
  palette: {
    primary: { main: '#102A43' },
    secondary: { main: '#109648' },
    background: { default: '#F0F4F8' },
    text: { primary: '#102A43', secondary: '#486581' },
  },
  shape: { borderRadius: 6 },
  components: {
     MuiDialogTitle: {
      styleOverrides: {
        root: {
          paddingTop: '1.2em', 
          fontWeight: 900,
        },
      },
    },

    MuiDialogContent: {
      styleOverrides: {
        root: {
          paddingTop: '16px !important', 
        },
      },
    },
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 700 } } },
    MuiAppBar: { styleOverrides: { root: { backgroundColor: '#102A43', borderBottom: '4px solid #109648' } } },
  },
});

/**
 * Компонент для защиты админ-маршрутов
 */
const PrivateRoute = ({ children }) => {
  const auth = localStorage.getItem('acs_auth');
  // Если в localStorage нет данных авторизации, отправляем на страницу логина
  return auth ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <FavoritesProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Box component="main" sx={{ flexGrow: 1 }}>
              <Routes>
                {/* Публичные маршруты */}
                <Route path="/" element={<Navigate to="/smart-selection" replace />} />
                <Route path="/smart-selection" element={<SmartSelection />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/manufacturers" element={<Manufacturers />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/equipment/:id" element={<Product />} />
                <Route path="/login" element={<Login />} />

                {/* ЗАЩИЩЕННЫЙ МАРШРУТ АДМИНКИ */}
                <Route 
                  path="/admin" 
                  element={
                    <PrivateRoute>
                      <AdminDashboard />
                    </PrivateRoute>
                  } 
                />
              </Routes>
            </Box>
          </Box>
        </Router>
      </ThemeProvider>
    </FavoritesProvider>
  );
}

export default App;