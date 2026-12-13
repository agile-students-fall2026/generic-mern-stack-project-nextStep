import { useState, useEffect, useContext } from 'react'
import AuthContext from './assets/AuthProvider'
import { useNavigate } from 'react-router-dom'
import useAccessibility from './useAccessibility'
import './css/pages.css'

function ProfilePage() {
    useAccessibility()  //loading the settings user inputed

    //creating state variables for data this page will need
    const [saved, setSaved] = useState(null)    //saved profile
    const [form, setForm] = useState(null)  //what user inputed [edited]
    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false
    })
    const togglePassword = (field) => {
        setShowPasswords(prev => ({
            ...prev,
            [field]: !prev[field]
        }))
    }
    const [isDirty, setIsDirty] = useState(false) // tracks the user editing the profile
    const { auth, setAuth } = useContext(AuthContext)    //reading logged in users data
    const [passwordForm, setPasswordForm] = useState({  //stores password inputs separately from the regular profile info
        currentPassword: '',                            //allows users to update profile without needing password verification
        newPassword: '',
        confirmPassword: ''
    })
    const navigate = useNavigate() //react navigation tool to move page to page

    useEffect(() => {   //grabbing profile from back-end route
        let ignore = false
        fetch('/api/profile', {
            headers: {
                'Authorization': `Bearer ${auth.accessToken}`
            }
        })
            .then(response => {
                //checking http req goes through
                if (!response.ok) {
                    throw new Error("failed request");
                }
                return response.json();
            })
            .then(user => {
                if (!ignore) {
                    setSaved(user)
                    setForm(user)
                }
            })
            .catch(error => {
                if (!ignore) {
                    console.error("Issue retrieving profile", error);
                }
            })
        return () => {
            ignore = true
        }
    }, [auth?.accessToken])

    //handles password change separately from the rest of the profile info
    const handleChangePassword = async (e) => {
        e.preventDefault()
        const { currentPassword, newPassword, confirmPassword } = passwordForm
        if (newPassword !== confirmPassword) {  //makes sure new password and confirmation match
            alert("New password does not match")
            return
        }
        try {
            const response = await fetch(   //sends current and new passwotd to the back-end for verification
                '/api/profile/change-password', {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${auth.accessToken}`
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            }
            )
            const data = await response.json()
            //display backend error if passwod change is rejected 
            if (!response.ok) {
                alert(data.error || "Password chnge failed")
                return
            }
            alert("Password change succesfully!")
            setPasswordForm({   //we clear inputs after a successful password change
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            })
        } catch (error) {
            alert("Unable to change password")
        }
    }

    const handleSave = async e => {   //tracking save button appears
        e.preventDefault()

        try {
            const response = await fetch('/api/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${auth.accessToken}`
                },
                body: JSON.stringify({
                    username: form.username,
                    name: form.name,
                    email: form.email,
                    age: form.age
                })

            })
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error ?? 'Failed to save profile');
            }

            const data = await response.json();

            setSaved(data.profile);
            setForm(data.profile);
            setIsDirty(false);

            alert('Profile updated successfully!');

        } catch (error) {
            console.error('Error saving profile:', error);
            alert(error instanceof Error ? error.message : 'Unable to save profile changes.');
        }
        //setSaved(form)
        //setIsDirty(false)
    }

    const handleDelete = async () => {    //tracks is user attempts to delete profile
        if (window.confirm('Are you sure you want to Delete your profile?')) {
            try {
                const response = await fetch('/api/profile', {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${auth.accessToken}`
                    }
                })
                if (!response.ok) {
                    throw new Error("Failed to delete profile")
                }

                //deleting users profile
                setAuth({})

                alert('Profile deleted successfully!')
                navigate('/login')   //navigates to home page

            } catch (error) {
                console.error("Error deleting profile", error)
                alert('Unable to delete profile')
            }
        }
    }

    const handleUsernameChange = e => { //updating username
        setForm({ ...form, username: e.target.value })
        setIsDirty(true)
    }

    const handleNameChange = e => { //updating name
        setForm({ ...form, name: e.target.value })
        setIsDirty(true)
    }

    const handleEmailChange = e => {    //updating email
        setForm({ ...form, email: e.target.value })
        setIsDirty(true)
    }

    const handleAgeChange = e => {  //updating age
        setForm({ ...form, age: e.target.value })
        setIsDirty(true)
    }


    if (!form) {    //if there is not data retrieved, profile processing i loaded
        return (
            <div className="screen profile-screen">
                <main className="content profile-content">
                    <h1 className="page-title">Profile</h1>
                    <p className="loading">Loading your profile...</p>
                </main>
            </div>
        )
    }


    return (
        <div className='screen profile-screen'>
            <main className="content profile-content">
                {/*back button to return to settings page */}
                <button type="button" className="back-button" onClick={() => navigate('/menu')}>
                    Back
                </button>
                <header className='page-header'>
                    <h1 className="page-title">Profile</h1>
                </header>
                <p className="page-description">Update your personal information.</p>
                <form className="profile-form" onSubmit={handleSave}>   {/*saves the perseonal info without changing account password */}
                    <label className="field">
                        <span className="field-label">Edit Username</span>
                        <input
                            className="form-input"
                            type="text"
                            value={form.username}
                            onChange={handleUsernameChange}
                        />
                    </label>

                    <label className="field">
                        <span className="field-label">Edit Name</span>
                        <input
                            className="form-input"
                            type="text"
                            value={form.name}
                            onChange={handleNameChange}
                        />
                    </label>

                    <label className="field">
                        <span className="field-label">Edit Email</span>
                        <input
                            className="form-input"
                            type="email"
                            value={form.email}
                            onChange={handleEmailChange}
                        />
                    </label>

                    <label className="field">
                        <span className="field-label">Edit Age</span>
                        <input
                            className="form-input"
                            type="number"
                            value={form.age}
                            onChange={handleAgeChange}
                        />
                    </label>

                    {/* <label className="field">
                        <span className="field-label">Change Password</span>

                        <div className="field-row">
                            <input
                                className="form-input"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                minLength={8}
                                placeholder="Leave blank to keep current password"
                                value={form.password}
                                onChange={e => {
                                    setForm({ ...form, password: e.target.value })
                                    setIsDirty(true)
                                }}
                            />

                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </label> */}

                    {isDirty && (
                        <button type="submit" className="btn btn-primary">
                            Save changes
                        </button>
                    )}

                </form>
                <section className="password-section">  {/*separate form for password changes after verifying current password */}
                    <h2>Change Password</h2>
                    <form className="profile-form" onSubmit={handleChangePassword}>
                        <div className='field'>
                            <label className='field-label' htmlFor='currentPassword'>Current Password</label>
                            <div className='password-input-row'>
                                <input
                                    id='currentPassword'
                                    className='form-input'
                                    type={showPasswords.currentPassword ? "text" : "password"}
                                    value={passwordForm.currentPassword}
                                    onChange={e => setPasswordForm({
                                        ...passwordForm,
                                        currentPassword: e.target.value
                                    })}
                                    autoComplete="current-password"
                                    required
                                />
                                <button type='button' className='password-toggle' onClick={() => togglePassword('currentPassword')}
                                    aria-label={showPasswords.currentPassword ? "Hide current password" : "Show current password"}
                                    aria-pressed={showPasswords.currentPassword}>
                                    {showPasswords.currentPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <div className="field" >
                            <label className='field-label' htmlFor='newPassword'>
                                New Password </label>
                            <div className="password-input-row">
                                <input
                                    id='newPassword'
                                    className='form-input'
                                    type={showPasswords.newPassword ? "text" : "password"}
                                    value={passwordForm.newPassword}
                                    onChange={e => setPasswordForm({
                                        ...passwordForm,
                                        newPassword: e.target.value
                                    })}
                                    autoComplete='new-password'
                                    minLength={8}
                                    required
                                />
                                <button
                                    type="button"
                                    className='password-toggle'
                                    onClick={() => togglePassword('newPassword')}
                                    aria-label={showPasswords.newPassword ? "Hide new password" : "Show new password"}
                                    aria-pressed={showPasswords.newPassword}>
                                    {showPasswords.newPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>
                        <div className="field">
                            <label className="field-label" htmlFor="confirmPassword">
                                Confirm New Password
                            </label>
                            <div className="password-input-row">
                                <input
                                    id="confirmPassword"
                                    className="form-input"
                                    type={showPasswords.confirmPassword ? "text" : "password"}
                                    value={passwordForm.confirmPassword}
                                    onChange={e => setPasswordForm({
                                        ...passwordForm,
                                        confirmPassword: e.target.value
                                    })}
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => togglePassword("confirmPassword")}
                                    aria-label={showPasswords.confirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                                    aria-pressed={showPasswords.confirmPassword}
                                >
                                    {showPasswords.confirmPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary">
                            Update Password
                        </button>
                    </form>
                </section>
                {/*//delete button*/}
                <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleDelete}>
                    Delete Profile
                </button>
            </main>
            <button
                className="menu-button"
                onClick={() => navigate('/menu')}>
                Menu
            </button>
        </div>
    )
}

export default ProfilePage