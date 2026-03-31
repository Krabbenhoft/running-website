import React from 'react'
import ReactDOM from 'react-dom/client'
import { useEffect, useState } from 'react'
import {
  getAdminRunners,
  getMyProfile,
  getMyTeammates,
  getPublicCharity,
  getPublicRace,
  getPublicSchedule,
  login,
  registerRunner,
} from './api'

const pages = ['home', 'login', 'register', 'dashboard', 'admin']

export default function App() {
  const [page, setPage] = useState('home')
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [message, setMessage] = useState('')
  const [charity, setCharity] = useState(null)
  const [race, setRace] = useState(null)
  const [schedule, setSchedule] = useState([])
  const [profile, setProfile] = useState(null)
  const [teammates, setTeammates] = useState([])
  const [adminRunners, setAdminRunners] = useState([])
  const [nameError, setNameError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [ageError, setAgeError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [teamnameError, setTeamnameError] = useState('')

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    age: '',
    emergencyPhone: '',
    password: '',
    teamName: '',
  })

  useEffect(() => {
    loadPublicData()
  }, [])

  useEffect(() => {
    if (token) {
      loadPrivateData(token)
    } else {
      setProfile(null)
      setTeammates([])
      setAdminRunners([])
    }
  }, [token])

  async function loadPublicData() {
    const [charityData, raceData, scheduleData] = await Promise.all([
      getPublicCharity(),
      getPublicRace(),
      getPublicSchedule(),
    ])

    setCharity(charityData)
    setRace(raceData)
    setSchedule(scheduleData)
  }

  async function loadPrivateData(currentToken) {
    const me = await getMyProfile(currentToken)
    setProfile(me)

    const mates = await getMyTeammates(currentToken)
    setTeammates(Array.isArray(mates) ? mates : [])

    if (me?.isAdmin) {
      const runners = await getAdminRunners(currentToken)
      setAdminRunners(Array.isArray(runners) ? runners : [])
    }
  }

  async function handleLogin(event) {
    event.preventDefault()
    setMessage('')

    // STUDENT TASK:
    // Improve this entire login flow, not just the styling.
    // Ideas from Designing the User Interface (Shneiderman et al.):
    // - Strive for consistency: use consistent labels, button wording, and layout.
    // - Offer informative feedback: show loading state, success state, and clear error state.
    // - Reduce short-term memory load: do not force users to remember where to go next.
    // - Support internal locus of control: make it obvious what happens after login.
    // - Permit easy reversal of actions: allow users to return to Home or Register easily.
    // You may redesign this form, split it into components, add icons, helper text,
    // or even turn it into a multi-column or card-based layout if that improves usability.


    const result = await login(loginForm.email, loginForm.password)

    if (result.error) {
      setMessage(result.error)
      return
    }

    localStorage.setItem('token', result.token)
    setToken(result.token)
    setMessage('Login successful. Now improve this UX.')
    setPage('dashboard')
  }

  async function handleRegister(event) {
    event.preventDefault()
    setMessage('')
    let error_message_strings = []
    // STUDENT TASK:
    // Add better front-end validation here and rethink the registration experience.
    // Consider the textbook principles below:
    // - Prevent errors instead of only reacting to them. [DONE]
    // - Use informative feedback near the field where the error occurs.
    // - Reduce memory load with examples, helper text, and smart defaults. [SAME AS ABOVE]
    // - Give the user a sense of closure after successful registration. (Will add name later) [DONE]
    const payload = {
      ...registerForm,
      //Regex from https://stackoverflow.com/questions/175739/how-can-i-check-if-a-string-is-a-valid-number
      age: /^\d+$/.test(registerForm.age) ? Number(registerForm.age) : 0,
      name: /^[A-Z][a-z]+\ [A-Z][a-z]+$/.test(registerForm.name) ? registerForm.name : "ERROR",
      email: /^\w+\@\w+\.\w+$/.test(registerForm.email) ? registerForm.email : "ERROR",
      teamName: /^([A-Z][a-z]+\ [A-Z][a-z]+|)$/.test(registerForm.teamName) ? registerForm.teamName : "ERROR",
      //Method of counting from https://stackoverflow.com/questions/7657824/count-the-number-of-integers-in-a-string
      emergencyPhone: registerForm.emergencyPhone.replace(/[^0-9]/g, "").length == 10 ? registerForm.emergencyPhone : "ERROR",
      password: /^.{7,}$/.test(registerForm.password) ? registerForm.password : "ERROR"
    }

    if(payload.age > 100 || payload.age < 10) {
      error_message_strings.push("Age should be an integer between 10 and 100")
      setAgeError(error_message_strings[error_message_strings.length - 1])
    }
    else {
      setAgeError('')
    }

    if(payload.name == "ERROR") {
      error_message_strings.push("Name should formated like 'John Smith' or 'Jane Doe'")
      setNameError(error_message_strings[error_message_strings.length - 1])

    }
    if(payload.teamName == "ERROR") {
      error_message_strings.push("Team name should formated like 'Fast Runners' or 'The Sprinters'")
      setTeamnameError(error_message_strings[error_message_strings.length - 1])
    }
    if(payload.email == "ERROR") {
      error_message_strings.push("Email should be valid")
      setEmailError(error_message_strings[error_message_strings.length - 1])
    }
    if(payload.emergencyPhone == "ERROR") {
      error_message_strings.push("Phone number should be a 10 digit US phone number")
      setPhoneError(error_message_strings[error_message_strings.length - 1])
    }
    if(payload.password == "ERROR") {
      error_message_strings.push("Password should have at least 7 characters")
      setPasswordError(error_message_strings[error_message_strings.length - 1])
    }
    console.log(error_message_strings)
    
    if (error_message_strings.length == 0) {
      const result = await registerRunner(payload)

      if (result.error) {
        setMessage(result.error)
        return
      }

      setMessage(`${payload.name} your registration with email ${payload.email} was successfull`)
      setPage('login')
    }
    else {
      setMessage("Please fix the errors listed bellow")
    }


  }

  function logout() {
    localStorage.removeItem('token')
    setToken('')
    setPage('home')
    setMessage('Logged out.')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Charity Run Starter</h1>
          <p className="subtitle">A minimal starter for the 5K charity run project.</p>
        </div>

        <nav className="nav">
          {pages.map((item) => (
            <button key={item} onClick={() => setPage(item)} className={page === item ? 'active' : ''}>
              {item}
            </button>
          ))}
          {token && <button onClick={logout}>logout</button>}
        </nav>
      </header>

      {message && <div className="message-box">{message}</div>}

      {/*
        STUDENT TASK:
        Redesign the overall experience, not only the visual skin.

        This file is intentionally minimal so that you can apply design ideas from
        Designing the User Interface: Strategies for Effective Human-Computer Interaction.

        You have a lot of creative freedom. For example, you may redesign:
        - the navigation model
        - page hierarchy and information architecture
        - page layout and spacing system
        - color system, typography, and visual hierarchy
        - cards, tables, lists, forms, and error messages
        - responsive behavior for phone, tablet, and desktop
        - status feedback, transitions, and empty states

        You are NOT limited to "make it prettier" or "finish the missing features."
        You may substantially rethink how the interface works as long as it still
        supports the project requirements and uses the provided backend APIs.
      */}

      <main className="main-grid">
        {page === 'home' && (
          <section className="panel">
            <h2>Home</h2>
            <p>
              {/*
                STUDENT TASK:
                Replace this basic text block with a true public landing page.

                Design opportunities:
                - Create a stronger first impression for the charity mission.
                - Use better calls to action for Register and Login.
                - Present race date, location, and highlights in a scannable way.
                - Consider storytelling, hero sections, feature cards, FAQ, or timeline views.
                - Show mobile-friendly layouts, not just a desktop layout shrunk down.

                Related textbook ideas:
                - Strive for consistency
                - Offer informative feedback
                - Design dialogs to yield closure
                - Reduce short-term memory load

                You may reorganize this page completely. You do not need to keep this structure.
              */}
              This page currently shows raw starter content only.
            </p>

            <div className="card-grid">
              <article className="card">
                <h3>Charity</h3>
                <pre>{JSON.stringify(charity, null, 2)}</pre>
              </article>

              <article className="card">
                <h3>Race</h3>
                <pre>{JSON.stringify(race, null, 2)}</pre>
              </article>

              <article className="card wide-card">
                <h3>Schedule</h3>
                <pre>{JSON.stringify(schedule, null, 2)}</pre>
              </article>
            </div>
          </section>
        )}

        {page === 'login' && (
          <section className="panel narrow-panel">
            <h2>Login</h2>
            {/*
              STUDENT TASK:
              Redesign this form for usability and visual clarity.

              Do more than changing colors. Think about:
              - field labels and helper text
              - input spacing and alignment
              - keyboard focus visibility
              - accessible error messages
              - success and failure feedback
              - what a first-time visitor should do next

              You may add:
              - a "show password" control
              - remember-me behavior
              - a forgot-password placeholder flow
              - social proof or reassurance text
              - inline hints or validation
            */}
            <form onSubmit={handleLogin} className="form-stack">
              <label>
                Email
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </label>

              <button type="submit">Login</button>
            </form>
          </section>
        )}

        {page === 'register' && (
          <section className="panel narrow-panel">
            <h2>Register</h2>
            {/*
              STUDENT TASK:
              Improve the registration experience in a substantial way.

              This is a strong place to apply textbook principles:
              - Consistency across labels, buttons, and spacing
              - Error prevention and informative feedback
              - Easy reversal of actions
              - Clear sense of progress and closure
              - Reduced memory load through examples and defaults

              Creative options:
              - group fields into sections such as Personal Info and Race Info
              - use a two-step or wizard-style form
              - explain why emergency phone is needed
              - clarify that team name is optional
              - create better confirmation messaging after submit
              - add thoughtful microcopy that makes the form feel more humane
            */}
            <form onSubmit={handleRegister} className="form-stack">
              {nameError && <div className="message-box">{nameError}</div>}
              <label>
                Name
                <input
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                />
              </label>

              {emailError && <div className="message-box">{emailError}</div>}
              <label>
                Email
                <input
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                />
              </label>
              
              {ageError && <div className="message-box">{ageError}</div>}
              <label>
                Age
                <input
                  value={registerForm.age}
                  onChange={(e) => setRegisterForm({ ...registerForm, age: e.target.value })}
                />
              </label>

              {phoneError && <div className="message-box">{phoneError}</div>}
              <label>
                Emergency Phone
                <input
                  value={registerForm.emergencyPhone}
                  onChange={(e) => setRegisterForm({ ...registerForm, emergencyPhone: e.target.value })}
                />
              </label>

              {passwordError && <div className="message-box">{passwordError}</div>}
              <label>
                Password
                <input
                  type="password"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                />
              </label>

              {teamnameError && <div className="message-box">{teamnameError}</div>}
              <label>
                Team Name (optional)
                <input
                  value={registerForm.teamName}
                  onChange={(e) => setRegisterForm({ ...registerForm, teamName: e.target.value })}
                />
              </label>

              <button type="submit">Create Account</button>
            </form>
          </section>
        )}

        {page === 'dashboard' && (
          <section className="panel">
            <h2>Runner Dashboard</h2>
            {/*
              STUDENT TASK:
              Turn this raw dashboard into a truly useful private runner experience.

              You may redesign the content structure completely.
              For example, you could add:
              - a welcome area with the runner's name
              - a race-day checklist
              - a route/map panel
              - weather or arrival tips
              - teammate cards instead of raw JSON
              - a schedule timeline instead of plain text
              - stronger empty states when the user has no team

              Think about these textbook themes:
              - frequent users may benefit from shortcuts
              - informative feedback helps users feel in control
              - closure helps users understand what to do next
              - recognition is often better than recall
            */}
            <div className="card-grid">
              <article className="card">
                <h3>My Profile</h3>
                <pre>{JSON.stringify(profile, null, 2)}</pre>
              </article>

              <article className="card">
                <h3>My Teammates</h3>
                <pre>{JSON.stringify(teammates, null, 2)}</pre>
              </article>

              <article className="card wide-card">
                <h3>Race Schedule</h3>
                <pre>{JSON.stringify(schedule, null, 2)}</pre>
              </article>
            </div>
          </section>
        )}

        {page === 'admin' && (
          <section className="panel">
            <h2>Admin</h2>
            {/*
              STUDENT TASK:
              Replace this raw admin view with a better management interface.

              Design opportunities:
              - improve scanning with a real table or card-based admin layout
              - add sort, filter, or search
              - visually distinguish admins from non-admins
              - add safer action design such as confirmation dialogs
              - improve mobile behavior for large datasets
              - add status chips, badges, or row actions

              This page is a good place to think about expert users.
              Shneiderman discusses shortcuts for frequent users; consider ways an admin
              can complete repeated tasks quickly and with fewer errors.
            */}
            {!profile?.isAdmin ? (
              <p>You must be an admin to use this page.</p>
            ) : (
              <div className="card">
                <pre>{JSON.stringify(adminRunners, null, 2)}</pre>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
