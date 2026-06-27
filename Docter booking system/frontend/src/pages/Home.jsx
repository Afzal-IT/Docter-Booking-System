import { Link } from 'react-router-dom';
import { FiSearch, FiCalendar, FiShield } from 'react-icons/fi';

const Home = () => {
  return (
    <div className="animate-page-fade-in">
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">Your Health, Our Priority</h1>
          <p className="text-xl mb-8 opacity-90">Book appointments with top doctors in just a few clicks</p>
          <Link to="/doctors" className="inline-block bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100">
            Find a Doctor
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: <FiSearch className="text-4xl" />, title: 'Find Doctors', desc: 'Search by specialization, location, and more' },
            { icon: <FiCalendar className="text-4xl" />, title: 'Easy Booking', desc: 'Book appointments in seconds with real-time availability' },
            { icon: <FiShield className="text-4xl" />, title: 'Secure & Private', desc: 'Your medical data is encrypted and protected' },
          ].map((f, i) => (
            <div key={i} className="card text-center">
              <div className="text-primary-600 mb-4 flex justify-center">{f.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;