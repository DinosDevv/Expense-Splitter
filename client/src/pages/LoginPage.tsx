import { useState } from "react";
import './LoginPage.css'

export function LoginPage () {
  const [loginMode, setLoginMode] = useState(true)

  return(
    <div className="login_page">
      {loginMode ?
        <form className="loginForm">
          <div className="login_header">
            <h1>Welcome back</h1>
            <p>Log in to keep splitting expenses with your groups.</p>
          </div>

          <div className="login_field">
            <label htmlFor="username">Username</label>
            <input id="username" type="text" placeholder="Username"/>
          </div>

          <div className="login_field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" placeholder="Password"/>
          </div>

          <button className="login_submit">Login</button>

          <button className="login_switch" type="button" onClick={() => setLoginMode(false)}>Switch To signup</button>
        </form>
         :
        <form className="loginForm">
          <div className="login_header">
            <h1>Create an account</h1>
            <p>Sign up to start tracking shared expenses.</p>
          </div>

          <div className="login_field">
            <label htmlFor="username">Username</label>
            <input id="username" type="text" placeholder="Username"/>
          </div>

          <div className="login_field">
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" placeholder="E-mail"/>
          </div>

          <div className="login_field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" placeholder="Password"/>
          </div>

          <div className="login_field">
            <label htmlFor="conf-password">Confirm Password</label>
            <input id="conf-password" type="password" placeholder="Confirm Password"/>
          </div>

          <button className="login_submit">Sign up</button>

          <button className="login_switch" type="button" onClick={() => setLoginMode(true)}>Switch To login</button>
        </form>
      }
    </div>
  )
}
