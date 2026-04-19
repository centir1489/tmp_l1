import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/home';
import Detail from './pages/detail';
import Form from './pages/form';
import GroupForm from './pages/groupForm';
import GroupEdit from './pages/groupEdit';
import './App.css';


const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/detail/:id" element={<Detail />} />
        <Route path="/add" element={<Form />} />
        <Route path="/add-group" element={<GroupForm />} />
        <Route path="/edit-group/:id" element={<GroupEdit />} />
      </Routes>
    </Router>
  )
}

export default App;