'use client';
import {useState} from 'react';
import {GlassButton} from 'nexora-glass-ui/core';
export function Counter(){const [count,setCount]=useState(0);return <GlassButton variant="primary" onClick={()=>setCount(c=>c+1)}>Count {count}</GlassButton>;}
