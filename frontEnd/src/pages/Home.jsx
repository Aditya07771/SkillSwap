import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Users, 
  Coins, 
  Zap, 
  Star, 
  BookOpen, 
  MessageSquare,
  CheckCircle,
  Sparkles,
  TrendingUp,
  Shield,
  Clock,
  Award
} from 'lucide-react';
import useAuthStore from '../store/authStore';

const Home = () => {
  const { isAuthenticated } = useAuthStore();

  // Main features
  const features = [
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: 'Learn Any Skill',
      description: 'From coding to cooking, find experts ready to teach you anything you want to learn.',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Teach & Earn',
      description: 'Share your expertise and earn credits for your knowledge. Everyone has something to teach.',
      color: 'bg-green-100 text-green-600',
    },
    {
      icon: <Coins className="w-6 h-6" />,
      title: 'Credit Economy',
      description: 'No cash needed. Earn credits by teaching, spend them on learning. Fair and balanced.',
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'AI Matching',
      description: 'Our smart algorithm finds perfect skill exchange partners based on your interests.',
      color: 'bg-purple-100 text-purple-600',
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: 'Real-time Chat',
      description: 'Communicate instantly with your learning partners. Coordinate sessions seamlessly.',
      color: 'bg-pink-100 text-pink-600',
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: 'Trust System',
      description: 'Reviews, ratings, and badges ensure quality experiences for everyone.',
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  // How it works steps
  const steps = [
    {
      number: '01',
      title: 'Create Your Profile',
      description: 'Sign up for free and list the skills you can teach and want to learn. Get 100 bonus credits!',
      icon: <Users className="w-8 h-8" />,
    },
    {
      number: '02',
      title: 'Find Your Match',
      description: 'Browse skills or let our AI match you with perfect learning partners in your area of interest.',
      icon: <Zap className="w-8 h-8" />,
    },
    {
      number: '03',
      title: 'Book a Session',
      description: 'Request a session, agree on timing, and connect via chat to prepare for your learning.',
      icon: <Clock className="w-8 h-8" />,
    },
    {
      number: '04',
      title: 'Learn & Grow',
      description: 'Complete your session, leave a review, and earn badges as you progress in your journey.',
      icon: <TrendingUp className="w-8 h-8" />,
    },
  ];

  // Stats
  const stats = [
    { value: '10K+', label: 'Active Users' },
    { value: '500+', label: 'Skills Available' },
    { value: '25K+', label: 'Sessions Completed' },
    { value: '4.9', label: 'Average Rating' },
  ];

  // Testimonials
  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Software Developer',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=0ea5e9&color=fff',
      content: 'I learned Spanish while teaching React. SkillSwap made it possible to grow in multiple areas without spending a dime!',
      rating: 5,
    },
    {
      name: 'Mike Johnson',
      role: 'Music Teacher',
      avatar: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=10b981&color=fff',
      content: 'Teaching guitar and learning web development has been an amazing journey. The community here is incredibly supportive.',
      rating: 5,
    },
    {
      name: 'Emily Davis',
      role: 'Graphic Designer',
      avatar: 'https://ui-avatars.com/api/?name=Emily+Davis&background=8b5cf6&color=fff',
      content: 'The AI matching is spot on! Found the perfect Python tutor who was also interested in learning design from me.',
      rating: 5,
    },
  ];

  // Categories
  const categories = [
    { name: 'Programming', icon: '💻', count: 150 },
    { name: 'Design', icon: '🎨', count: 89 },
    { name: 'Music', icon: '🎵', count: 76 },
    { name: 'Languages', icon: '🌍', count: 120 },
    { name: 'Fitness', icon: '💪', count: 45 },
    { name: 'Cooking', icon: '🍳', count: 38 },
    { name: 'Business', icon: '💼', count: 67 },
    { name: 'Photography', icon: '📷', count: 52 },
  ];

  return (
    <div className="min-h-screen">
      {/* ==================== HERO SECTION ==================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm mb-8">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span>Join 10,000+ skill swappers worldwide</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              Swap Skills.
              <span className="block text-primary-200">Grow Together.</span>
            </h1>

            {/* Subheadline */}
            <p className="text-xl lg:text-2xl text-primary-100 mb-10 max-w-2xl mx-auto leading-relaxed">
              The peer-to-peer skill exchange marketplace. Teach what you know, 
              learn what you don't. <span className="text-yellow-300 font-semibold">No money needed—just credits!</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/skills" 
                    className="btn bg-white text-primary-700 hover:bg-primary-50 px-8 py-4 text-lg font-semibold shadow-xl shadow-primary-900/20"
                  >
                    Explore Skills
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link 
                    to="/dashboard" 
                    className="btn border-2 border-white/30 text-white hover:bg-white/10 px-8 py-4 text-lg"
                  >
                    Go to Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link 
                    to="/register" 
                    className="btn bg-white text-primary-700 hover:bg-primary-50 px-8 py-4 text-lg font-semibold shadow-xl shadow-primary-900/20"
                  >
                    Get Started Free
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link 
                    to="/login" 
                    className="btn border-2 border-white/30 text-white hover:bg-white/10 px-8 py-4 text-lg"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-primary-200 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span>100 Free Credits</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span>No Credit Card Required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span>Cancel Anytime</span>
              </div>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path 
              d="M0 60L60 55C120 50 240 40 360 45C480 50 600 70 720 75C840 80 960 70 1080 60C1200 50 1320 40 1380 35L1440 30V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V60Z" 
              fill="#F9FAFB"
            />
          </svg>
        </div>
      </section>

      {/* ==================== STATS SECTION ==================== */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-primary-600 mb-1">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FEATURES SECTION ==================== */}
      <section className="py-20 lg:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">
              Why SkillSwap?
            </span>
            <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-4">
              Everything You Need to Learn & Teach
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              A simple, trust-based platform for exchanging knowledge and skills with people around the world.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg hover:border-primary-100 transition-all duration-300 group"
              >
                <div className={`w-14 h-14 ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS SECTION ==================== */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">
              How It Works
            </span>
            <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-4">
              Get Started in 4 Simple Steps
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              From signup to your first skill exchange in minutes. It's that easy!
            </p>
          </div>

          {/* Steps */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary-200 to-primary-100"></div>
                )}
                
                <div className="relative text-center">
                  {/* Step Number */}
                  <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-primary-200 relative z-10">
                    {step.icon}
                  </div>
                  
                  {/* Number Badge */}
                  <div className="absolute top-0 right-1/2 translate-x-12 -translate-y-2 w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-bold">
                    {step.number}
                  </div>

                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <Link 
              to={isAuthenticated ? "/skills" : "/register"} 
              className="btn btn-primary px-8 py-4 text-lg"
            >
              {isAuthenticated ? "Start Exploring" : "Create Free Account"}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== CATEGORIES SECTION ==================== */}
      <section className="py-20 lg:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">
              Explore Categories
            </span>
            <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-4">
              Skills for Every Interest
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              From tech to art, fitness to languages—find what you want to learn.
            </p>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category, index) => (
              <Link 
                key={index}
                to={`/skills?category=${category.name.toLowerCase()}`}
                className="bg-white rounded-xl p-6 text-center hover:shadow-lg hover:border-primary-200 border border-gray-100 transition-all group"
              >
                <span className="text-4xl mb-3 block group-hover:scale-110 transition-transform">
                  {category.icon}
                </span>
                <h3 className="font-semibold mb-1">{category.name}</h3>
                <p className="text-sm text-gray-500">{category.count} skills</p>
              </Link>
            ))}
          </div>

          {/* View All */}
          <div className="text-center mt-10">
            <Link 
              to="/skills" 
              className="text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-2"
            >
              View All Skills
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS SECTION ==================== */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">
              Testimonials
            </span>
            <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-4">
              Loved by Skill Swappers
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              See what our community members are saying about their experience.
            </p>
          </div>

          {/* Testimonials Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="bg-gray-50 rounded-2xl p-8 relative"
              >
                {/* Quote Icon */}
                <div className="absolute top-6 right-6 text-primary-100 text-6xl font-serif">
                  "
                </div>

                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>

                {/* Content */}
                <p className="text-gray-700 mb-6 leading-relaxed relative z-10">
                  "{testimonial.content}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-3">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== BENEFITS SECTION ==================== */}
      <section className="py-20 lg:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div>
              <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">
                Why Choose Us
              </span>
              <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-6">
                The Smarter Way to Learn New Skills
              </h2>
              <p className="text-gray-600 text-lg mb-8">
                Traditional learning is expensive and one-directional. SkillSwap creates a community 
                where everyone is both a learner and a teacher.
              </p>

              {/* Benefits List */}
              <div className="space-y-4">
                {[
                  { icon: <Shield className="w-5 h-5" />, text: 'Verified users with reviews and ratings' },
                  { icon: <Coins className="w-5 h-5" />, text: 'No money needed - earn by teaching' },
                  { icon: <Zap className="w-5 h-5" />, text: 'AI-powered matching for best results' },
                  { icon: <MessageSquare className="w-5 h-5" />, text: 'Built-in real-time chat system' },
                  { icon: <Award className="w-5 h-5" />, text: 'Earn badges and build your reputation' },
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      {benefit.icon}
                    </div>
                    <span className="text-gray-700">{benefit.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Stats Card */}
            <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-xl border border-gray-100">
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                  <TrendingUp className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold">Growing Community</h3>
                <p className="text-gray-500">Join thousands of learners</p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">98%</div>
                  <div className="text-sm text-gray-500">Satisfaction Rate</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">4.9★</div>
                  <div className="text-sm text-gray-500">Average Rating</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">50+</div>
                  <div className="text-sm text-gray-500">Countries</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">24/7</div>
                  <div className="text-sm text-gray-500">Support</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FINAL CTA SECTION ==================== */}
      <section className="py-20 lg:py-28 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-80 h-80 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Icon */}
          <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-8">
            <Sparkles className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
            Ready to Start Your Skill Exchange Journey?
          </h2>
          <p className="text-xl text-primary-100 mb-10 max-w-2xl mx-auto">
            Join our community today and get <span className="text-yellow-300 font-semibold">100 free credits</span> to 
            start learning. No credit card required!
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={isAuthenticated ? '/skills' : '/register'}
              className="btn bg-white text-primary-700 hover:bg-primary-50 px-10 py-4 text-lg font-semibold shadow-xl"
            >
              {isAuthenticated ? 'Explore Skills' : 'Join SkillSwap Free'}
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/skills"
              className="btn border-2 border-white/30 text-white hover:bg-white/10 px-10 py-4 text-lg"
            >
              Browse Skills First
            </Link>
          </div>

          {/* Trust Text */}
          <p className="mt-8 text-primary-200 text-sm">
            ✓ Free to join &nbsp;&nbsp; ✓ No credit card required &nbsp;&nbsp; ✓ Cancel anytime
          </p>
        </div>
      </section>

      {/* ==================== FAQ SECTION (BONUS) ==================== */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'How do credits work?',
                a: 'You earn credits by teaching others and spend credits to learn. Every new user gets 100 free credits to start. When you complete a teaching session, you earn the credit cost of your skill.'
              },
              {
                q: 'Is SkillSwap really free?',
                a: 'Yes! SkillSwap operates on a credit-based economy. You can use it entirely for free by teaching skills to earn credits, then spending those credits to learn new skills.'
              },
              {
                q: 'How does the AI matching work?',
                a: 'Our algorithm analyzes your skills offered, skills wanted, availability, ratings, and activity to find the best potential matches. It calculates a compatibility score to help you find perfect learning partners.'
              },
              {
                q: 'What if a session goes wrong?',
                a: 'Sessions can be cancelled before completion with full credit refund. We also have a review and rating system to maintain quality. Repeated bad reviews can result in account restrictions.'
              },
            ].map((faq, index) => (
              <details 
                key={index}
                className="group bg-gray-50 rounded-xl"
              >
                <summary className="flex items-center justify-between p-6 cursor-pointer font-semibold">
                  {faq.q}
                  <span className="text-primary-600 group-open:rotate-180 transition-transform">
                    ↓
                  </span>
                </summary>
                <div className="px-6 pb-6 text-gray-600">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;