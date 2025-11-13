
import React, { useState, createContext, useContext, useEffect, useMemo, useCallback } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { User, UserRole, UserStatus, Level, Branch, Room, Subject, Course, Grade, Announcement } from './types';
import {
    SchoolIcon, UsersIcon, BookOpenIcon, ClipboardListIcon, MegaphoneIcon, GraduationCapIcon,
    BuildingIcon, LogOutIcon, MenuIcon, XIcon, CheckCircleIcon, XCircleIcon,
    EditIcon, TrashIcon, PlusCircleIcon
} from './components/Icons';

// MOCK DATA 
const MOCK_DATA = {
    users: [
        { id: 'admin1', firstName: 'Admin', lastName: 'User', email: 'admin@school.com', phone: '123456789', photo: 'https://picsum.photos/seed/admin1/100', role: UserRole.ADMIN, status: UserStatus.ACTIVE, password: 'password' },
        { id: 'prof1', firstName: 'Jean', lastName: 'Dupont', email: 'prof1@school.com', phone: '123456789', photo: 'https://picsum.photos/seed/prof1/100', role: UserRole.PROFESSOR, status: UserStatus.ACTIVE, password: 'password', subjects: ['Mathématiques', 'Physique'] },
        { id: 'prof2', firstName: 'Aisha', lastName: 'Bensalah', email: 'prof2@school.com', phone: '123456789', photo: 'https://picsum.photos/seed/prof2/100', role: UserRole.PROFESSOR, status: UserStatus.ACTIVE, password: 'password', subjects: ['Français', 'Histoire'] },
        { id: 'student1', firstName: 'Alice', lastName: 'Martin', email: 'student1@school.com', phone: '123456789', photo: 'https://picsum.photos/seed/student1/100', role: UserRole.STUDENT, status: UserStatus.ACTIVE, password: 'password', levelId: 'l1', branchId: 'b1', professorIds: ['prof1', 'prof2'] },
        { id: 'student2', firstName: 'Omar', lastName: 'El Fassi', email: 'student2@school.com', phone: '123456789', photo: 'https://picsum.photos/seed/student2/100', role: UserRole.STUDENT, status: UserStatus.ACTIVE, password: 'password', levelId: 'l1', branchId: 'b1', professorIds: ['prof1', 'prof2'] },
        { id: 'pending_prof', firstName: 'Pending', lastName: 'Professor', email: 'pending.prof@school.com', phone: '987654321', photo: 'https://picsum.photos/seed/pprof/100', role: UserRole.PROFESSOR, status: UserStatus.PENDING, levelId: 'l1', branchId: 'b1'},
        { id: 'pending_student', firstName: 'Pending', lastName: 'Student', email: 'pending.student@school.com', phone: '987654321', photo: 'https://picsum.photos/seed/pstud/100', role: UserRole.STUDENT, status: UserStatus.PENDING, levelId: 'l2', branchId: 'b2'},
    ] as User[],
    levels: [
        { id: 'l1', name: 'Niveau 1' },
        { id: 'l2', name: 'Niveau 2' },
        { id: 'l3', name: 'Niveau 3' },
    ] as Level[],
    branches: [
        { id: 'b1', name: 'Sciences' },
        { id: 'b2', name: 'Lettres' },
    ] as Branch[],
    rooms: [
        { id: 'r1', number: '101', pavilion: 'A', photo: 'https://picsum.photos/seed/room1/400/300' },
        { id: 'r2', number: '102', pavilion: 'A', photo: 'https://picsum.photos/seed/room2/400/300' },
        { id: 'r3', number: '201', pavilion: 'B', photo: 'https://picsum.photos/seed/room3/400/300' },
    ] as Room[],
    subjects: [
        {id: 's1', name: 'Mathématiques', professorId: 'prof1', levelId: 'l1', coefficient: 4},
        {id: 's2', name: 'Physique', professorId: 'prof1', levelId: 'l1', coefficient: 3},
        {id: 's3', name: 'Français', professorId: 'prof2', levelId: 'l1', coefficient: 3},
        {id: 's4', name: 'Histoire', professorId: 'prof2', levelId: 'l1', coefficient: 2},
    ] as Subject[],
    courses: [
        { id: 'c1', title: 'Algèbre Linéaire', content: 'Introduction aux espaces vectoriels.', day: 'Lundi', time: '10:00 - 12:00', roomId: 'r1', subjectId: 's1' },
        { id: 'c2', title: 'Grammaire Française', content: 'Les bases de la grammaire.', day: 'Mardi', time: '08:00 - 10:00', roomId: 'r2', subjectId: 's3' },
    ] as Course[],
    grades: [
        { id: 'g1', studentId: 'student1', subjectId: 's1', score: 15 },
        { id: 'g2', studentId: 'student1', subjectId: 's2', score: 12 },
        { id: 'g3', studentId: 'student1', subjectId: 's3', score: 18 },
        { id: 'g4', studentId: 'student2', subjectId: 's1', score: 14 },
    ] as Grade[],
    announcements: [
        { id: 'a1', title: 'Rentrée Scolaire', content: 'La rentrée est prévue pour le 5 septembre.', date: '2023-08-20', authorId: 'prof1' },
        { id: 'a2', title: 'Examen de mi-semestre', content: 'Les examens auront lieu la semaine du 15 octobre.', date: '2023-09-10', authorId: 'prof2' },
    ] as Announcement[],
};

// TRANSLATIONS
const translations = {
    fr: {
        schoolName: "Système Scolaire",
        login: "Connexion",
        home: "Accueil",
        announcements: "Annonces",
        registerStudent: "Inscrire un étudiant",
        registerProfessor: "Inscrire un professeur",
        viewRooms: "Consulter les salles",
        email: "Email",
        password: "Mot de passe",
        logout: "Déconnexion",
        dashboard: "Tableau de bord",
        welcome: "Bienvenue",
        // Admin
        manageStudents: "Gérer les étudiants",
        manageProfessors: "Gérer les professeurs",
        registrationRequests: "Demandes d'inscription",
        manageLevels: "Gérer les niveaux",
        manageRooms: "Gérer les salles",
        resetPassword: "Réinitialiser le mot de passe",
        approve: "Approuver",
        reject: "Rejeter",
        pendingUsers: "Utilisateurs en attente",
        activeUsers: "Utilisateurs actifs",
        // Professor
        manageSubjects: "Gérer les matières",
        manageCourses: "Gérer les cours",
        assignGrades: "Attribuer les notes",
        publishAnnouncement: "Publier une annonce",
        // Student
        viewProfessors: "Liste des professeurs",
        viewClassmates: "Liste des camarades",
        viewCourses: "Consulter les cours",
        viewGrades: "Consulter les notes",
        finalReportCard: "Bulletin final",
        // Forms
        firstName: "Prénom",
        lastName: "Nom",
        phone: "Téléphone",
        photo: "Photo",
        level: "Niveau",
        branch: "Branche",
        professor: "Professeur",
        register: "S'inscrire",
        title: "Titre",
        content: "Contenu",
        day: "Jour",
        time: "Horaire",
        room: "Salle",
        subject: "Matière",
        score: "Note",
        coefficient: "Coefficient",
        add: "Ajouter",
        edit: "Modifier",
        delete: "Supprimer",
        save: "Enregistrer",
        cancel: "Annuler",
    },
    ar: {
        schoolName: "النظام المدرسي",
        login: "تسجيل الدخول",
        home: "الرئيسية",
        announcements: "الإعلانات",
        registerStudent: "تسجيل طالب جديد",
        registerProfessor: "تسجيل أستاذ جديد",
        viewRooms: "عرض القاعات",
        email: "البريد الإلكتروني",
        password: "كلمة المرور",
        logout: "تسجيل الخروج",
        dashboard: "لوحة التحكم",
        welcome: "مرحباً",
        // Admin
        manageStudents: "إدارة الطلاب",
        manageProfessors: "إدارة الأساتذة",
        registrationRequests: "طلبات التسجيل",
        manageLevels: "إدارة المستويات",
        manageRooms: "إدارة القاعات",
        resetPassword: "إعادة تعيين كلمة المرور",
        approve: "موافقة",
        reject: "رفض",
        pendingUsers: "المستخدمون المعلقون",
        activeUsers: "المستخدمون النشطون",
        // Professor
        manageSubjects: "إدارة المواد",
        manageCourses: "إدارة الدروس",
        assignGrades: "إعطاء النقاط",
        publishAnnouncement: "نشر إعلان",
        // Student
        viewProfessors: "قائمة الأساتذة",
        viewClassmates: "قائمة زملاء الدراسة",
        viewCourses: "عرض الدروس",
        viewGrades: "عرض النقاط",
        finalReportCard: "كشف النقاط النهائي",
        // Forms
        firstName: "الاسم الأول",
        lastName: "الاسم الأخير",
        phone: "الهاتف",
        photo: "صورة",
        level: "المستوى",
        branch: "الشعبة",
        professor: "الأستاذ",
        register: "تسجيل",
        title: "العنوان",
        content: "المحتوى",
        day: "اليوم",
        time: "التوقيت",
        room: "القاعة",
        subject: "المادة",
        score: "النقطة",
        coefficient: "المعامل",
        add: "إضافة",
        edit: "تعديل",
        delete: "حذف",
        save: "حفظ",
        cancel: "إلغاء",
    }
};

type Language = 'fr' | 'ar';
type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.fr) => string;
  dir: 'ltr' | 'rtl';
};

const LanguageContext = createContext<LanguageContextType | null>(null);

const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<Language>('fr');
    const dir = language === 'ar' ? 'rtl' : 'ltr';

    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = dir;
    }, [language, dir]);

    const t = useCallback((key: keyof typeof translations.fr) => {
        return translations[language][key] || key;
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
            {children}
        </LanguageContext.Provider>
    );
};

const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
    return context;
};

type AuthContextType = {
  user: User | null;
  login: (email: string, pass: string) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);

    const login = (email: string, pass: string) => {
        const foundUser = MOCK_DATA.users.find(u => u.email === email && u.password === pass && u.status === UserStatus.ACTIVE);
        if (foundUser) {
            setUser(foundUser);
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
    };
    
    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within an AuthProvider");
    return context;
};

// Main App Component and Router
export default function App() {
  return (
    <LanguageProvider>
        <AuthProvider>
            <HashRouter>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register/:role" element={<RegisterPage />} />
                    <Route path="/view-rooms" element={<ViewRoomsPublic />} />
                    
                    <Route path="/admin/*" element={<ProtectedRoute role={UserRole.ADMIN}><AdminLayout /></ProtectedRoute>} />
                    <Route path="/professor/*" element={<ProtectedRoute role={UserRole.PROFESSOR}><ProfessorLayout /></ProtectedRoute>} />
                    <Route path="/student/*" element={<ProtectedRoute role={UserRole.STUDENT}><StudentLayout /></ProtectedRoute>} />

                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </HashRouter>
        </AuthProvider>
    </LanguageProvider>
  );
}

// Higher-Order Components & Layouts
const ProtectedRoute: React.FC<{ children: React.ReactElement, role: UserRole }> = ({ children, role }) => {
    const { user } = useAuth();
    if (!user) {
        return <Navigate to="/login" />;
    }
    if (user.role !== role) {
        // Redirect to their own dashboard or home if role doesn't match
        return <Navigate to={`/${user.role}`} />;
    }
    return children;
};

const LanguageSwitcher = () => {
    const { language, setLanguage } = useLanguage();
    
    const toggleLanguage = () => {
        setLanguage(lang => lang === 'fr' ? 'ar' : 'fr');
    }

    return (
        <button onClick={toggleLanguage} className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">
            {language === 'fr' ? 'العربية' : 'Français'}
        </button>
    );
};

const AppHeader: React.FC<{ onMenuClick: () => void }> = ({ onMenuClick }) => {
    const { t } = useLanguage();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 bg-white border-b shadow-sm dark:bg-gray-800 dark:border-gray-700 md:px-6">
            <div className="flex items-center gap-4">
                {user && (
                    <button onClick={onMenuClick} className="lg:hidden">
                        <MenuIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                    </button>
                )}
                 <Link to="/" className="flex items-center gap-2 text-lg font-semibold sm:text-base">
                    <SchoolIcon className="w-6 h-6 text-blue-600" />
                    <span className="hidden sm:inline-block">{t('schoolName')}</span>
                </Link>
            </div>
            <div className="flex items-center gap-4">
                <LanguageSwitcher />
                {user ? (
                    <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">
                        <LogOutIcon className="w-4 h-4" />
                        {t('logout')}
                    </button>
                ) : (
                    <Link to="/login" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                        {t('login')}
                    </Link>
                )}
            </div>
        </header>
    );
};

const HomePage = () => {
    const { t } = useLanguage();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    return (
        <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
            <AppHeader onMenuClick={() => setIsMenuOpen(!isMenuOpen)} />
            <main className="flex-1">
                <section className="w-full py-12 text-white bg-blue-600 md:py-24 lg:py-32 xl:py-48">
                    <div className="container px-4 text-center md:px-6">
                        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">{t('schoolName')}</h1>
                        <p className="max-w-[600px] mx-auto text-blue-100 md:text-xl my-6">{t('welcome')}</p>
                    </div>
                </section>
                <section className="container px-4 py-12 mx-auto md:px-6 md:py-16">
                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                         <Link to="/register/student" className="p-6 text-center transition-transform transform bg-white rounded-lg shadow-md hover:scale-105">
                            <GraduationCapIcon className="w-12 h-12 mx-auto text-blue-600" />
                            <h3 className="mt-4 text-xl font-semibold">{t('registerStudent')}</h3>
                        </Link>
                        <Link to="/register/professor" className="p-6 text-center transition-transform transform bg-white rounded-lg shadow-md hover:scale-105">
                            <UsersIcon className="w-12 h-12 mx-auto text-blue-600" />
                            <h3 className="mt-4 text-xl font-semibold">{t('registerProfessor')}</h3>
                        </Link>
                        <Link to="/view-rooms" className="p-6 text-center transition-transform transform bg-white rounded-lg shadow-md hover:scale-105">
                            <BuildingIcon className="w-12 h-12 mx-auto text-blue-600" />
                            <h3 className="mt-4 text-xl font-semibold">{t('viewRooms')}</h3>
                        </Link>
                    </div>
                </section>
                 <section className="py-12 bg-gray-100 md:py-16 dark:bg-gray-800">
                    <div className="container px-4 mx-auto md:px-6">
                        <h2 className="mb-8 text-3xl font-bold text-center">{t('announcements')}</h2>
                        <div className="space-y-4">
                            {MOCK_DATA.announcements.map(ann => (
                                <div key={ann.id} className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-700">
                                    <h3 className="text-xl font-semibold">{ann.title}</h3>
                                    <p className="mt-2 text-gray-600 dark:text-gray-300">{ann.content}</p>
                                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{ann.date}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};

const LoginPage = () => {
    const { t } = useLanguage();
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (login(email, password)) {
            // Success, will be redirected by ProtectedRoute logic
        } else {
            setError('Invalid credentials');
        }
    };

    if (user) {
        return <Navigate to={`/${user.role}/dashboard`} />;
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
                <div className="text-center">
                    <SchoolIcon className="w-12 h-12 mx-auto text-blue-600" />
                    <h2 className="mt-6 text-3xl font-bold">{t('login')}</h2>
                </div>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('email')}</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('password')}</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <div>
                        <button type="submit" className="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">{t('login')}</button>
                    </div>
                </form>
                <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                    <Link to="/" className="font-medium text-blue-600 hover:text-blue-500">
                        &larr; {t('home')}
                    </Link>
                </p>
            </div>
        </div>
    );
};

const RegisterPage = () => {
    // This is a placeholder for the registration logic.
    // In a real app, this would submit to an API.
    // Here it would add a user with 'pending' status.
    const { t } = useLanguage();
    const location = useLocation();
    const role = location.pathname.split('/').pop() as 'student' | 'professor';
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would gather form data and add a new user to MOCK_DATA.users with status PENDING.
        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-center p-4">
                 <CheckCircleIcon className="w-16 h-16 mx-auto text-green-500" />
                <h2 className="mt-6 text-3xl font-bold">Registration Submitted</h2>
                <p className="mt-2 text-lg text-gray-600 dark:text-gray-300">Your registration request has been sent to the administrator for approval.</p>
                <Link to="/" className="mt-8 px-6 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                    &larr; {t('home')}
                </Link>
            </div>
        );
    }
    
    return (
        <div className="flex items-center justify-center min-h-screen py-12 bg-gray-100 dark:bg-gray-900">
            <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
                <h2 className="text-3xl font-bold text-center">
                    {role === 'student' ? t('registerStudent') : t('registerProfessor')}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium">{t('firstName')}</label>
                            <input type="text" required className="w-full px-3 py-2 mt-1 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium">{t('lastName')}</label>
                            <input type="text" required className="w-full px-3 py-2 mt-1 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">{t('email')}</label>
                        <input type="email" required className="w-full px-3 py-2 mt-1 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">{t('phone')}</label>
                        <input type="tel" required className="w-full px-3 py-2 mt-1 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium">{t('photo')}</label>
                        <input type="file" className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium">{t('level')}</label>
                        <select required className="w-full px-3 py-2 mt-1 border rounded-md dark:bg-gray-700 dark:border-gray-600">
                            {MOCK_DATA.levels.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">{t('branch')}</label>
                        <select required className="w-full px-3 py-2 mt-1 border rounded-md dark:bg-gray-700 dark:border-gray-600">
                            {MOCK_DATA.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                     {role === 'student' && (
                        <div>
                            <label className="block text-sm font-medium">{t('professor')}</label>
                            <select required className="w-full px-3 py-2 mt-1 border rounded-md dark:bg-gray-700 dark:border-gray-600">
                                {MOCK_DATA.users.filter(u => u.role === UserRole.PROFESSOR).map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                            </select>
                        </div>
                    )}
                    <button type="submit" className="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">{t('register')}</button>
                </form>
            </div>
        </div>
    );
};

const ViewRoomsPublic = () => {
    const {t} = useLanguage();
    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            <AppHeader onMenuClick={()=>{}}/>
            <main className="container p-4 mx-auto md:p-6">
                <h1 className="mb-8 text-3xl font-bold text-center">{t('viewRooms')}</h1>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {MOCK_DATA.rooms.map(room => (
                        <div key={room.id} className="overflow-hidden bg-white rounded-lg shadow-md dark:bg-gray-800">
                            <img src={room.photo} alt={`Room ${room.number}`} className="object-cover w-full h-48"/>
                            <div className="p-4">
                                <h2 className="text-xl font-semibold">Room {room.number}</h2>
                                <p className="text-gray-600 dark:text-gray-400">Pavilion: {room.pavilion}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};


// Admin Components
const AdminLayout = () => {
    const { t } = useLanguage();
    const { user } = useAuth();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    
    const adminNavLinks = [
      { to: "dashboard", label: t('dashboard'), icon: <SchoolIcon /> },
      { to: "requests", label: t('registrationRequests'), icon: <ClipboardListIcon /> },
      { to: "students", label: t('manageStudents'), icon: <GraduationCapIcon /> },
      { to: "professors", label: t('manageProfessors'), icon: <UsersIcon /> },
      { to: "settings", label: t('manageLevels') + ' & ' + t('manageRooms'), icon: <BuildingIcon /> },
    ];
    
    return (
        <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
            <aside className={`fixed inset-y-0 left-0 z-40 w-[280px] bg-gray-100/40 border-r dark:bg-gray-800/40 backdrop-blur-sm transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:static lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
                <div className="flex flex-col h-full">
                     <div className="flex items-center h-16 px-6 border-b">
                         <Link to="/admin/dashboard" className="flex items-center gap-2 font-semibold">
                            <SchoolIcon className="w-6 h-6 text-blue-600" />
                            <span>{t('schoolName')} - Admin</span>
                         </Link>
                         <button onClick={() => setSidebarOpen(false)} className="p-2 ml-auto -mr-4 rounded-full lg:hidden hover:bg-gray-200 dark:hover:bg-gray-700"><XIcon /></button>
                     </div>
                     <nav className="flex-1 px-4 py-4 space-y-1">
                        {adminNavLinks.map(link => (
                            <Link key={link.to} to={link.to} className="flex items-center gap-3 px-3 py-2 text-gray-700 transition-all rounded-lg hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-50">
                                {link.icon} {link.label}
                            </Link>
                        ))}
                     </nav>
                </div>
            </aside>
            <div className="flex flex-col">
                <AppHeader onMenuClick={() => setSidebarOpen(true)} />
                <main className="flex-1 p-4 bg-gray-50/50 sm:px-6 sm:py-0 md:gap-8 dark:bg-gray-900/50">
                    <Routes>
                        <Route path="dashboard" element={<div><h1 className="text-2xl font-bold">{t('welcome')} {user?.firstName}</h1></div>} />
                        <Route path="requests" element={<RegistrationRequests />} />
                        <Route path="students" element={<ManageUsers role={UserRole.STUDENT} />} />
                        <Route path="professors" element={<ManageUsers role={UserRole.PROFESSOR} />} />
                        <Route path="settings" element={<div>Settings Page</div>} />
                        <Route index element={<Navigate to="dashboard" />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
};

const RegistrationRequests = () => {
    const { t } = useLanguage();
    const pendingUsers = MOCK_DATA.users.filter(u => u.status === UserStatus.PENDING);
    // In a real app, you would have functions to approve/reject that call an API
    return (
        <div className="p-4">
            <h1 className="mb-4 text-2xl font-bold">{t('registrationRequests')}</h1>
            <div className="overflow-x-auto bg-white rounded-lg shadow dark:bg-gray-800">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th className="px-6 py-3">{t('firstName')}</th>
                            <th className="px-6 py-3">{t('lastName')}</th>
                            <th className="px-6 py-3">{t('email')}</th>
                            <th className="px-6 py-3">Role</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingUsers.map(user => (
                             <tr key={user.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                <td className="px-6 py-4">{user.firstName}</td>
                                <td className="px-6 py-4">{user.lastName}</td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4 capitalize">{user.role}</td>
                                <td className="flex items-center gap-2 px-6 py-4">
                                    <button className="flex items-center gap-1 px-3 py-1 text-xs text-white bg-green-600 rounded-md hover:bg-green-700">
                                        <CheckCircleIcon className="w-4 h-4" /> {t('approve')}
                                    </button>
                                     <button className="flex items-center gap-1 px-3 py-1 text-xs text-white bg-red-600 rounded-md hover:bg-red-700">
                                        <XCircleIcon className="w-4 h-4" /> {t('reject')}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {pendingUsers.length === 0 && <p className="p-6 text-center text-gray-500">No pending requests.</p>}
            </div>
        </div>
    )
}

const ManageUsers: React.FC<{ role: UserRole }> = ({ role }) => {
    const { t } = useLanguage();
    const users = MOCK_DATA.users.filter(u => u.role === role && u.status === UserStatus.ACTIVE);
    
    return (
        <div className="p-4">
            <h1 className="mb-4 text-2xl font-bold">{role === UserRole.STUDENT ? t('manageStudents') : t('manageProfessors')}</h1>
             <div className="overflow-x-auto bg-white rounded-lg shadow dark:bg-gray-800">
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th className="px-6 py-3"></th>
                            <th className="px-6 py-3">{t('firstName')}</th>
                            <th className="px-6 py-3">{t('lastName')}</th>
                            <th className="px-6 py-3">{t('email')}</th>
                            <th className="px-6 py-3">{t('phone')}</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                             <tr key={user.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                <td className="px-6 py-4"><img src={user.photo} alt="avatar" className="w-10 h-10 rounded-full" /></td>
                                <td className="px-6 py-4">{user.firstName}</td>
                                <td className="px-6 py-4">{user.lastName}</td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.phone}</td>
                                <td className="flex items-center gap-2 px-6 py-4">
                                    <button className="p-2 text-blue-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"><EditIcon className="w-4 h-4" /></button>
                                    <button className="p-2 text-red-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"><TrashIcon className="w-4 h-4" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}


// Professor Components
const ProfessorLayout = () => {
    const { t } = useLanguage();
    const { user } = useAuth();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    
    const profNavLinks = [
      { to: "dashboard", label: t('dashboard'), icon: <SchoolIcon /> },
      { to: "subjects", label: t('manageSubjects'), icon: <BookOpenIcon /> },
      { to: "courses", label: t('manageCourses'), icon: <ClipboardListIcon /> },
      { to: "grades", label: t('assignGrades'), icon: <GraduationCapIcon /> },
      { to: "announcements", label: t('publishAnnouncement'), icon: <MegaphoneIcon /> },
    ];
    
    return (
        <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
             <aside className={`fixed inset-y-0 left-0 z-40 w-[280px] bg-gray-100/40 border-r dark:bg-gray-800/40 backdrop-blur-sm transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:static lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
                <div className="flex flex-col h-full">
                     <div className="flex items-center h-16 px-6 border-b">
                         <Link to="/professor/dashboard" className="flex items-center gap-2 font-semibold">
                            <SchoolIcon className="w-6 h-6 text-blue-600" />
                            <span>{t('schoolName')} - Prof.</span>
                         </Link>
                         <button onClick={() => setSidebarOpen(false)} className="p-2 ml-auto -mr-4 rounded-full lg:hidden hover:bg-gray-200 dark:hover:bg-gray-700"><XIcon /></button>
                     </div>
                     <nav className="flex-1 px-4 py-4 space-y-1">
                        {profNavLinks.map(link => (
                            <Link key={link.to} to={link.to} className="flex items-center gap-3 px-3 py-2 text-gray-700 transition-all rounded-lg hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-50">
                                {link.icon} {link.label}
                            </Link>
                        ))}
                     </nav>
                </div>
            </aside>
            <div className="flex flex-col">
                <AppHeader onMenuClick={() => setSidebarOpen(true)} />
                <main className="flex-1 p-4 bg-gray-50/50 sm:px-6 sm:py-0 md:gap-8 dark:bg-gray-900/50">
                    <Routes>
                        <Route path="dashboard" element={<div><h1 className="text-2xl font-bold">{t('welcome')} {user?.firstName}</h1></div>} />
                        <Route path="subjects" element={<div>Subjects Page</div>} />
                        <Route path="courses" element={<div>Courses Page</div>} />
                        <Route path="grades" element={<div>Grades Page</div>} />
                        <Route path="announcements" element={<div>Announcements Page</div>} />
                        <Route index element={<Navigate to="dashboard" />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
};

// Student Components
const StudentLayout = () => {
    const { t } = useLanguage();
    const { user } = useAuth();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    
    const studentNavLinks = [
      { to: "dashboard", label: t('dashboard'), icon: <SchoolIcon /> },
      { to: "courses", label: t('viewCourses'), icon: <BookOpenIcon /> },
      { to: "grades", label: t('viewGrades'), icon: <GraduationCapIcon /> },
      { to: "report-card", label: t('finalReportCard'), icon: <ClipboardListIcon /> },
      { to: "directory", label: t('viewProfessors') + ' & ' + t('viewClassmates'), icon: <UsersIcon /> },
    ];
    
    return (
        <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
             <aside className={`fixed inset-y-0 left-0 z-40 w-[280px] bg-gray-100/40 border-r dark:bg-gray-800/40 backdrop-blur-sm transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:static lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
                <div className="flex flex-col h-full">
                     <div className="flex items-center h-16 px-6 border-b">
                         <Link to="/student/dashboard" className="flex items-center gap-2 font-semibold">
                            <SchoolIcon className="w-6 h-6 text-blue-600" />
                            <span>{t('schoolName')} - Student</span>
                         </Link>
                         <button onClick={() => setSidebarOpen(false)} className="p-2 ml-auto -mr-4 rounded-full lg:hidden hover:bg-gray-200 dark:hover:bg-gray-700"><XIcon /></button>
                     </div>
                     <nav className="flex-1 px-4 py-4 space-y-1">
                        {studentNavLinks.map(link => (
                            <Link key={link.to} to={link.to} className="flex items-center gap-3 px-3 py-2 text-gray-700 transition-all rounded-lg hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-50">
                                {link.icon} {link.label}
                            </Link>
                        ))}
                     </nav>
                </div>
            </aside>
            <div className="flex flex-col">
                <AppHeader onMenuClick={() => setSidebarOpen(true)} />
                <main className="flex-1 p-4 bg-gray-50/50 sm:px-6 sm:py-0 md:gap-8 dark:bg-gray-900/50">
                    <Routes>
                        <Route path="dashboard" element={<div><h1 className="text-2xl font-bold">{t('welcome')} {user?.firstName}</h1></div>} />
                        <Route path="courses" element={<StudentCourses />} />
                        <Route path="grades" element={<StudentGrades />} />
                        <Route path="report-card" element={<div>Report Card Page</div>} />
                        <Route path="directory" element={<div>Directory Page</div>} />
                        <Route index element={<Navigate to="dashboard" />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
};

const StudentCourses = () => {
    const { t } = useLanguage();
    const { user } = useAuth();
    if (!user) return null;

    // Simplified logic: show all courses for now
    const courses = MOCK_DATA.courses;

    return (
        <div className="p-4">
            <h1 className="mb-4 text-2xl font-bold">{t('viewCourses')}</h1>
            <div className="space-y-4">
                {courses.map(course => {
                    const subject = MOCK_DATA.subjects.find(s => s.id === course.subjectId);
                    const room = MOCK_DATA.rooms.find(r => r.id === course.roomId);
                    return (
                        <div key={course.id} className="p-4 bg-white rounded-lg shadow dark:bg-gray-800">
                            <h2 className="text-xl font-semibold">{course.title} <span className="text-sm font-normal text-gray-500">({subject?.name})</span></h2>
                            <p className="mt-1 text-gray-600 dark:text-gray-300">{course.content}</p>
                            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span>{course.day}, {course.time}</span>
                                <span>{t('room')}: {room?.number}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const StudentGrades = () => {
    const { t } = useLanguage();
    const { user } = useAuth();
    if (!user) return null;

    const grades = MOCK_DATA.grades.filter(g => g.studentId === user.id);
    
    return (
        <div className="p-4">
            <h1 className="mb-4 text-2xl font-bold">{t('viewGrades')}</h1>
             <div className="overflow-x-auto bg-white rounded-lg shadow dark:bg-gray-800">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th className="px-6 py-3">{t('subject')}</th>
                            <th className="px-6 py-3">{t('score')} (/20)</th>
                            <th className="px-6 py-3">{t('coefficient')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {grades.map(grade => {
                            const subject = MOCK_DATA.subjects.find(s => s.id === grade.subjectId);
                            return (
                                <tr key={grade.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                    <td className="px-6 py-4 font-medium">{subject?.name}</td>
                                    <td className="px-6 py-4">{grade.score}</td>
                                    <td className="px-6 py-4">{subject?.coefficient}</td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
