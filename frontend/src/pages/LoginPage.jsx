import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, LogIn, AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import AuthService from '../services/AuthService';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await AuthService.login({ email, password });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            fontFamily: "'Poppins', sans-serif",
            backgroundColor: '#fff',
            overflow: 'hidden'
        }}>
            {/* Left Side: Branding (Inspiré de la Sidebar - Version Slate Prestige) */}
            <div className="login-left" style={{
                flex: '0 0 60%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 35%, #334155 70%, #475569 100%)',
                color: 'white',
                padding: '60px',
                textAlign: 'center',
                position: 'relative'
            }}>
                {/* Background Logo Layer (Grande photo floue) */}
                <div style={{
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    right: '0',
                    bottom: '0',
                    backgroundImage: 'url("/uasz-logo.jpg")',
                    backgroundSize: '900px', // Très grande
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    filter: 'blur(60px) brightness(0.5)',
                    opacity: '0.3',
                    zIndex: '0',
                    transform: 'scale(1.1)'
                }} />

                <div style={{
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    right: '0',
                    bottom: '0',
                    background: 'radial-gradient(circle at center, rgba(255,215,0,0.02) 0%, transparent 70%)',
                    zIndex: '1'
                }} />

                <div className="animate-float-smooth" style={{ zIndex: '2', animation: 'fadeInLeft 1.2s ease-out' }}>
                    <div className="glass-heavy border-iridescent" style={{
                        width: '180px',
                        height: '180px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 30px',
                        boxShadow: 'var(--shadow-layered-lg), var(--shadow-glow-accent)',
                        padding: '20px'
                    }}>
                        <img
                            src="/uasz-logo.jpg"
                            alt="Logo UASZ"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain',
                                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))'
                            }}
                        />
                    </div>
                    <h1 style={{
                        fontSize: '4.5rem',
                        fontWeight: '800',
                        marginBottom: '10px',
                        letterSpacing: '2px'
                    }}>UASZ</h1>
                    <p style={{
                        fontSize: '1.5rem',
                        opacity: '0.9',
                        fontWeight: '300',
                        marginBottom: '40px'
                    }}>Université Assane Seck de Ziguinchor</p>
                    <div style={{
                        width: '60px',
                        height: '4px',
                        background: '#ffd700',
                        margin: '0 auto 40px',
                        borderRadius: '2px'
                    }} />
                    <p style={{
                        fontSize: '1.3rem',
                        maxWidth: '600px',
                        margin: '0 auto',
                        lineHeight: '1.6',
                        fontWeight: '400',
                        fontStyle: 'italic'
                    }}>
                        "Plateforme Intégrée de Gestion des Enseignements"
                    </p>
                </div>

                <div style={{
                    position: 'absolute',
                    bottom: '40px',
                    left: '0',
                    right: '0',
                    fontSize: '0.9rem',
                    opacity: '0.5',
                    zIndex: '2'
                }}>
                    &copy; 2024 - 2025 Université Assane Seck de Ziguinchor
                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className="login-right glass-light" style={{
                flex: '1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
                zIndex: '3',
                boxShadow: 'var(--shadow-layered-lg)'
            }}>
                <div style={{
                    width: '100%',
                    maxWidth: '400px',
                    animation: 'fadeInRight 0.8s ease-out'
                }}>
                    <div style={{ marginBottom: '50px', textAlign: 'center' }}>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#0f172a', marginBottom: '15px', animation: 'slideDown 0.6s ease-out' }}>Bienvenue</h2>
                        <p style={{ color: '#475569', fontSize: '1.15rem', animation: 'slideDown 0.8s ease-out' }}>Connectez-vous à votre espace personnel</p>
                    </div>

                    {error && (
                        <div style={{
                            backgroundColor: '#fff5f5',
                            border: '1px solid #feb2b2',
                            color: '#c53030',
                            padding: '15px',
                            borderRadius: '12px',
                            marginBottom: '30px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            fontSize: '0.95rem'
                        }}>
                            <AlertCircle size={20} flexShrink={0} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div style={{ marginBottom: '35px' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '12px',
                                color: '#1e293b',
                                fontSize: '1rem',
                                fontWeight: '600',
                                letterSpacing: '0.3px'
                            }}>Adresse email</label>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                borderBottom: '3px solid #e0e0e0',
                                padding: '18px 10px',
                                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                borderRadius: '8px 8px 0 0',
                                backgroundColor: '#f9f9f9'
                            }} className="custom-input-group">
                                <Mail size={24} color="#1e293b" style={{ opacity: '0.7', marginRight: '18px', transition: 'all 0.3s' }} className="input-icon" />
                                <input
                                    type="email"
                                    placeholder="exemple@uasz.sn"
                                    style={{
                                        border: 'none',
                                        outline: 'none',
                                        width: '100%',
                                        fontSize: '1.2rem',
                                        color: '#333',
                                        background: 'transparent',
                                        fontWeight: '500'
                                    }}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '25px' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '12px',
                                color: '#1e293b',
                                fontSize: '1rem',
                                fontWeight: '600',
                                letterSpacing: '0.3px'
                            }}>Mot de passe</label>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                borderBottom: '3px solid #e0e0e0',
                                padding: '18px 10px',
                                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                borderRadius: '8px 8px 0 0',
                                backgroundColor: '#f9f9f9'
                            }} className="custom-input-group">
                                <Lock size={24} color="#1e293b" style={{ opacity: '0.7', marginRight: '18px', transition: 'all 0.3s' }} className="input-icon" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    style={{
                                        border: 'none',
                                        outline: 'none',
                                        width: '100%',
                                        fontSize: '1.2rem',
                                        color: '#333',
                                        background: 'transparent',
                                        fontWeight: '500'
                                    }}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: '#1e293b',
                                        opacity: '0.6',
                                        transition: 'all 0.3s',
                                        padding: '5px'
                                    }}
                                    className="toggle-password"
                                >
                                    {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                                </button>
                            </div>
                        </div>

                        <div style={{ textAlign: 'right', marginBottom: '40px' }}>
                            <a href="#" style={{ color: '#3b82f6', fontSize: '0.9rem', fontWeight: '500', textDecoration: 'none' }}>
                                Mot de passe oublié ?
                            </a>
                        </div>

                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                padding: '22px',
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #3b82f6 100%)',
                                color: '#fff',
                                fontSize: '1.3rem',
                                fontWeight: '700',
                                border: 'none',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '15px',
                                boxShadow: '0 8px 32px rgba(15, 23, 42, 0.25), 0 0 20px rgba(59, 130, 246, 0.4)',
                                transition: 'var(--transition-smooth)',
                                position: 'relative',
                                overflow: 'hidden',
                                letterSpacing: '0.5px'
                            }}
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="custom-spinner" />
                                    <span>Connexion...</span>
                                </>
                            ) : (
                                <>
                                    <span>Se connecter</span>
                                    <LogIn size={22} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            <style>{`
                @media (max-width: 991px) {
                    .login-left { display: none !important; }
                    .login-right { flex: 1 !important; box-shadow: none !important; }
                }
                
                .custom-input-group:focus-within {
                    border-bottom-color: #ffd700 !important;
                    background-color: #fff !important;
                    box-shadow: 0 4px 12px rgba(255, 215, 0, 0.15);
                    transform: translateY(-2px);
                }
                
                .custom-input-group:focus-within .input-icon {
                    opacity: 1 !important;
                    transform: scale(1.1);
                }
                
                .toggle-password:hover {
                    opacity: 1 !important;
                    transform: scale(1.15);
                }
                
                .login-button:hover:not(:disabled) {
                    transform: translateY(-4px) scale(1.02);
                    box-shadow: 0 12px 40px rgba(15, 23, 42, 0.3), 0 0 30px rgba(59, 130, 246, 0.6);
                    filter: brightness(1.1);
                }
                
                .login-button:active:not(:disabled) {
                    transform: translateY(-1px);
                }
                
                .login-button::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                    transition: left 0.5s;
                }
                
                .login-button:hover::before {
                    left: 100%;
                }
                
                @keyframes fadeInLeft {
                    from { opacity: 0; transform: translateX(-50px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                
                @keyframes fadeInRight {
                    from { opacity: 0; transform: translateX(30px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                @keyframes pulse {
                    0%, 100% { transform: scale(1); box-shadow: 0 20px 60px rgba(0,0,0,0.3), 0 0 0 10px rgba(255,255,255,0.05); }
                    50% { transform: scale(1.05); box-shadow: 0 25px 70px rgba(0,0,0,0.4), 0 0 0 15px rgba(255,215,0,0.1); }
                }

                .custom-spinner {
                    width: 24px;
                    height: 24px;
                    border: 3px solid rgba(255,255,255,0.3);
                    border-top-color: #fff;
                    border-radius: 50%;
                    animation: spin 0.8s linear infinite;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default LoginPage;
