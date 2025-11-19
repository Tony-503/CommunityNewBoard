import React, { useEffect, useState } from "react";
import { useRoutes, Link } from "react-router-dom";
import AuthForm from "./pages/AuthForm";
import RegisterForm from "./pages/RegisterForm";
import { supabase } from "./client";
import CreateNews from "./pages/CreateNews";
import Readnews from "./pages/Readnews";
import EditNews from "./pages/EditNews";
import Deleted from "./pages/Delete";
import EachNews from "./pages/EachNews";



import "./App.css";

function App() {
  const [user, setUser] = useState(null);

  // Load user & listen for changes
  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setUser(data?.user ?? null);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      subscription?.subscription?.unsubscribe();
    };
  }, []);

  // Router config
  const element = useRoutes([
    {
      path: "/",
      element: <Readnews currentUser={user} />,
    },
    {
      path: "/RegisterForm",
      element: <RegisterForm  />,
    },
   
    {
      path: "/AuthForm",
      element: <AuthForm onSuccess={() => {}} />,
    },
  
    {
      path: "/CreateNews",
      element: <CreateNews user={user} />,
    },

    {
      path: "/Readnews",
      element: <Readnews currentUser={user} />,
    },
    {
      path: "/EditNews/:id",
      element: <EditNews />,
    },

    {
      path: "/Delete/:id",
      element: <Deleted currentUser={user} />,
    },
    {
      path: "/EachNews/:id",
      element: <EachNews currentUser={user} />,
    },
  
    
  ]);

  // If user logged in
  if (user) {
    return (
      <div style={{ padding: 16 }}>
        



        <nav>
          
          <Link to="/">Home</Link>
          <Link to="/Readnews">News Board</Link>
          <Link to="/CreateNews">Create News</Link>
          <Link to="" className="logout">
           <button
          onClick={async () => {
            await supabase.auth.signOut();
          }}
        >
          Sign out
        </button></Link>

        </nav>

        <h1>
          Welcome, {user.user_metadata?.displayName || user.email || "User"}
        </h1>
        <section style={{ marginTop: 20 }}>
          <h2>News Board</h2>
        </section>

        <div>{element}</div>

    
      </div>
    );
  }

  // If user NOT logged in
  return (
    <>
      <nav>
        <Link to="/AuthForm" className="auth-right">Login</Link> |{" "}
        <Link to="/RegisterForm">Register</Link>
      </nav>
      
     <p>Login/register to access Create and comment features.</p>
      {element}
      
      
    </>
  );
}

export default App;
