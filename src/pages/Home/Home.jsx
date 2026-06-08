import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import "./Home.css";

function Home() {

 return (
  <>
   <Navbar />

   <div className="home">

    <h1>Welcome To GameVerse</h1>

    <p>
      Play 5+ Amazing Games
    </p>

   </div>

   <Footer />
  </>
 );
}

export default Home;