import React, {useState} from 'react'
import { useNavigate, Link } from 'react-router'
import {useAuth} from '../hooks/useAuth'
const Register = () => {
    const navigate = useNavigate()
    const [username, setUsername] = React.useState('')
    const [email, setEmail] = React.useState('')
    const [password, setPassword] = React.useState('')
    const {loading, handleRegister} = useAuth()
    const handleSubmit = async (e) => {
        e.preventDefault()
        await handleRegister({username, email, password})
        navigate('/')
    }
    if(loading){
        return (
            <main>
            <h1>Loading...</h1>
            </main>)
    }
    return (
        <main>
            <div className='form-container'>
                <h1>Register</h1>
                <form>
                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input 
                            type="text" 
                            id="username" 
                            placeholder='Enter username' 
                            name="username"
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input 
                            type="email" 
                            id="email" 
                            placeholder='Enter email address' 
                            name="email"
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input 
                            type="password" 
                            id="password" 
                            placeholder='Enter password' 
                            name="password"
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button className="btn primary-button" type='submit' onClick={handleSubmit}>Register</button>
                </form>
                <p>Already have an account? <Link to="/login">Login</Link></p>
            </div>
        </main>
    )
}

export default Register