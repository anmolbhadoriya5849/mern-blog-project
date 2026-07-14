
import './App.css'
import Navbar from './components/navbar'
import { Routes, Route } from 'react-router-dom'
import UserAuthForm from './components/UserAuthForm'
import EditorPage from './components/editor.page.tsx'
import EmailVerify from './components/emailVerify.tsx'
import BlogsPage from './components/blogsPage.tsx'
import UserBlog from './components/UserBlog.tsx'
import CommentSidebar from './components/commentSidebar.tsx'

function App() {

  return (
    <>
      <Routes>
        <Route path='/editor' element={<EditorPage />} />
        <Route path='/' element={<Navbar />}>
          <Route index element={<BlogsPage />} />
          <Route path='login' element={<UserAuthForm type="login"/>} />
          <Route path='register' element={<UserAuthForm type="register"/>} />
          <Route path='emailVerify' element={<EmailVerify />} />
          <Route path='/blog/:id' element={<UserBlog />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
