import LoginPage from "./Components/LoginPage";

function App() {
  
  const handleLogin = async (role, {username, password}) => {
    if(password.length < 6)throw new Error("Incorrect username or password.");
    console.log(`Logged in as ${role}:`, username);
    };

  return <LoginPage onLogin={handleLogin} />;
}

export default App
