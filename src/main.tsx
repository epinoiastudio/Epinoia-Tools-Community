import {MotionProvider} from './motion';
import {locale} from './locale';
import React from 'react';import {createRoot} from 'react-dom/client';import App from './App';import './style.css';import './studio.css';import './catalog.css';document.documentElement.lang=locale;createRoot(document.getElementById('root')!).render(<React.StrictMode><MotionProvider><App/></MotionProvider></React.StrictMode>);
