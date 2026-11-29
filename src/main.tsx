import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router';

import Create from './pages/Create/Create';
import Event from './pages/Event/Event';
import Hub from './pages/Hub/Hub';
import Join from './pages/Join/Join';
import Key from './pages/Key/Key';
import Start from './pages/Start/Start';
import Not_found from './pages/Not_found/Not_found';
import Styleguide from './pages/Styleguide/Styleguide';

createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Start />} />
            <Route path="/create" element={<Create />} />
            <Route path="/join" element={<Join />} />
            <Route path="/e/:code" element={<Event />} />
            <Route path="/hub" element={<Hub />} />
            <Route path="/key" element={<Key />} />
            <Route path="/styleguide" element={<Styleguide />} />
            <Route path="*" element={<Not_found />} />
        </Routes>
    </BrowserRouter>
);
