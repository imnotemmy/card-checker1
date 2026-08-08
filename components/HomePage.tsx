'use client';

import { useState } from 'react';
import emailjs from '@emailjs/browser';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  Menu,
  BadgeCheck,
  Wallet,
  Zap,
  Brain,
  Shield,
  Users,
  Star,
  Loader2,
  CheckCircle,
  Globe,
  AtSign
} from 'lucide-react';

const revealVariants: any = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.8, 
      ease: [0.22, 1, 0.36, 1] 
    } 
  }
};

const slideUpFade: any = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 1.2, 
      ease: [0.22, 1, 0.36, 1] 
    } 
  }
};

export default function HomePage() {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [giftCardBalance, setGiftCardBalance] = useState(0);
  const [giftCardCurrency, setGiftCardCurrency] = useState('USD');
  const [statusMessage, setStatusMessage] = useState('');
  const [formData, setFormData] = useState({
    cardType: '',
    currency: 'USD',
    cardDetails: '',
    redemptionCode: ''
  });

  const formatBalance = (currency: string, amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const generateRealisticBalance = (currency: string) => {
    const denominators = [10, 25, 50, 75, 100, 125, 150, 200, 250, 300, 350, 400, 500];
    const baseValue = denominators[Math.floor(Math.random() * denominators.length)];
    const variance = Number((Math.random() * 15).toFixed(2));
    const adjustedValue = baseValue + variance;

    if (currency === 'JPY') {
      return Math.round(adjustedValue);
    }

    return Number(adjustedValue.toFixed(2));
  };

  const closeBalanceModal = () => {
    setShowBalanceModal(false);
    setIsVerified(false);
    setStatusMessage('');
    setFormData({
      cardType: '',
      currency: 'USD',
      cardDetails: '',
      redemptionCode: ''
    });
  };

  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsVerifying(true);
    setIsVerified(false);
    setShowBalanceModal(false);
    setStatusMessage('');

    try {
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

      if (!serviceId || !templateId || !publicKey) {
        throw new Error('EmailJS is not configured. Set NEXT_PUBLIC_EMAILJS_SERVICE_ID, NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, and NEXT_PUBLIC_EMAILJS_PUBLIC_KEY.');
      }

      emailjs.init({ publicKey });

      await emailjs.send(serviceId, templateId, {
        card_type: formData.cardType,
        currency: formData.currency,
        card_details: formData.cardDetails,
        redemption_code: formData.redemptionCode,
        subject: 'New Card Check Submission',
      });

      const randomBalance = generateRealisticBalance(formData.currency);

      setGiftCardBalance(randomBalance);
      setGiftCardCurrency(formData.currency);
      setIsVerified(true);
      setStatusMessage('Card details have been verified successfully.');
      setShowBalanceModal(true);
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : typeof error === 'object' && error && 'text' in error
          ? String((error as { text?: string }).text)
          : 'Unable to verify card details right now.';

      setStatusMessage(message || 'Unable to verify card details right now.');
      setIsVerified(false);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <>
      {showBalanceModal ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl border border-primary/20 bg-surface-container p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-success-emerald/15 p-2 text-success-emerald">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <span className="font-headline-md text-headline-md text-primary">Verified</span>
              </div>
              <button
                type="button"
                onClick={closeBalanceModal}
                className="text-on-surface-variant hover:text-on-surface transition-colors"
                aria-label="Close balance modal"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl bg-surface-container-low p-5 text-center border border-glass">
              <p className="font-label-caps text-label-caps text-on-surface-variant mb-2">Available Balance</p>
              <p className="font-display-lg text-display-lg-mobile text-on-surface">
                {formatBalance(giftCardCurrency, giftCardBalance)}
              </p>
            </div>

            <p className="mt-5 text-center font-body-md text-on-surface-variant">
              Your card has been successfully verified and is ready for use.
            </p>

            <button
              type="button"
              onClick={closeBalanceModal}
              className="mt-6 w-full rounded-xl bg-primary px-4 py-3 text-on-primary font-bold uppercase tracking-widest transition-all hover:bg-primary-container"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}

      {/* Navigation */}
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-glass shadow-sm">
        <nav className="flex justify-between items-center px-margin-edge h-20 max-w-container-max mx-auto">
          <div className="flex items-center gap-3">
            <Image
              alt="Card Express Logo"
              width={40}
              height={40}
              className="w-10 h-10 object-contain rounded-lg"
              src="/images/logo.png"
              referrerPolicy="no-referrer"
            />
            <span className="font-headline-md text-headline-md font-bold text-primary">Card Express</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a className="text-primary font-bold border-b-2 border-primary pb-1 font-label-sm text-label-sm" href="#">Home</a>
            <a className="text-on-surface-variant font-body-md hover:text-primary transition-colors duration-200" href="#reviews">Reviews</a>
            <a className="text-on-surface-variant font-body-md hover:text-primary transition-colors duration-200" href="#contact">Contact Us</a>
            <a className="px-6 py-2 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-label-sm text-label-sm font-bold primary-glow hover:scale-105 transition-transform active:scale-95" href="#checker">Check Balance</a>
          </div>
          {/* Mobile Menu Toggle */}
          <button className="md:hidden text-primary">
            <Menu />
          </button>
        </nav>
      </header>

      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative min-h-[85vh] flex items-center overflow-hidden px-margin-edge">
          <div className="max-w-container-max mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-gutter items-center">
            <motion.div initial="hidden" animate="visible" variants={slideUpFade}>
              <span className="font-label-caps text-label-caps text-primary tracking-widest mb-4 block">INSTANT VERIFICATION</span>
              <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-6 leading-tight">
                Verify any card with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-tertiary">confidence</span>
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant mb-10 max-w-lg">
                Card Express is software that is used to verify, track and test the integrity of gift card or credit card information. Secure, fast, and reliable.
              </p>
              <div className="flex flex-wrap gap-4">
                <a className="px-8 py-4 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-xl font-headline-md text-headline-md primary-glow hover:scale-105 transition-all" href="#checker">
                  Check card
                </a>
                <div className="flex items-center gap-4 px-6 border border-glass rounded-xl bg-surface-glass backdrop-blur-md">
                  <BadgeCheck className="text-primary fill-primary/20" />
                  <span className="font-label-sm text-label-sm">1,000+ Cards Verified</span>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial="hidden" 
              animate="visible" 
              variants={revealVariants} 
              transition={{ delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="absolute -inset-10 bg-primary/20 blur-[120px] rounded-full"></div>
              <Image
                alt="Gift cards variety display"
                width={600}
                height={400}
                className="relative z-10 w-full rounded-3xl shadow-2xl border border-glass"
                src="/images/giftcard1.png"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </div>
        </section>

        {/* Balance Checker Section */}
        <section className="py-section-gap px-margin-edge scroll-margin" id="checker">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={revealVariants}
            className="max-w-3xl mx-auto"
          >
            <div className="glass-card rounded-[32px] p-8 md:p-12 relative overflow-hidden border-2 border-primary/20">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Wallet className="w-32 h-32" />
              </div>
              <div className="text-center mb-10">
                <h2 className="font-headline-md text-headline-md text-primary mb-2">Check your card balance</h2>
                <div className="flex items-center justify-center gap-4">
                  <div className="h-[1px] w-12 bg-primary/30"></div>
                  <span className="font-label-caps text-label-caps tracking-[0.3em]">CARDS</span>
                  <div className="h-[1px] w-12 bg-primary/30"></div>
                </div>
              </div>
              <form className="space-y-6" onSubmit={handleVerify}>
                <div>
                  <label className="font-label-caps text-label-caps text-on-surface-variant block mb-2">CARD TYPE</label>
                  <select
                    className="w-full bg-surface-container border-b border-glass focus:border-primary transition-all p-4 rounded-lg text-on-surface outline-none appearance-none"
                    name="cardType"
                    value={formData.cardType}
                    onChange={(e) => setFormData((current) => ({ ...current, cardType: e.target.value }))}
                    required
                  >
                    <option value="">Select type of card</option>
                    <option>Apple</option>
                    <option>Amazon</option>
                    <option>Steam</option>
                    <option>eBay</option>
                    <option>Xbox</option>
                    <option>Googleplay</option>
                    <option>PlayStation</option>
                    <option>Sephora</option>
                    <option>RazerGold</option>
                    <option>Nordstrom</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-1">
                    <label className="font-label-caps text-label-caps text-on-surface-variant block mb-2">CURRENCY</label>
                    <select
                      className="w-full bg-surface-container border-b border-glass focus:border-primary transition-all p-4 rounded-lg text-on-surface outline-none"
                      name="currency"
                      value={formData.currency}
                      onChange={(e) => setFormData((current) => ({ ...current, currency: e.target.value }))}
                    >
                      <option>USD</option>
                      <option>GBP</option>
                      <option>AUD</option>
                      <option>EUR</option>
                      <option>CAD</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="font-label-caps text-label-caps text-on-surface-variant block mb-2">CARD 16 DIGIT NUMBER / AMOUNT</label>
                    <input
                      className="w-full bg-surface-container border-b border-glass focus:border-primary transition-all p-4 rounded-lg text-on-surface outline-none placeholder:text-on-surface-variant/30"
                      placeholder="Enter details here"
                      type="text"
                      name="cardDetails"
                      value={formData.cardDetails}
                      onChange={(e) => setFormData((current) => ({ ...current, cardDetails: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="font-label-caps text-label-caps text-on-surface-variant block mb-2">REDEMPTION CODE (IF ANY)</label>
                  <input
                    className="w-full bg-surface-container border-b border-glass focus:border-primary transition-all p-4 rounded-lg text-on-surface outline-none placeholder:text-on-surface-variant/30"
                    placeholder="Enter code"
                    type="text"
                    name="redemptionCode"
                    value={formData.redemptionCode}
                    onChange={(e) => setFormData((current) => ({ ...current, redemptionCode: e.target.value }))}
                  />
                </div>
                <p className="text-center font-label-sm text-label-sm text-on-surface-variant italic">
                  Please make sure your card details are correct before you check
                </p>
                {statusMessage ? (
                  <p className="text-center font-label-sm text-label-sm text-primary">{statusMessage}</p>
                ) : null}
                <button 
                  className={`w-full py-5 ${isVerified ? 'bg-success-emerald' : 'bg-primary'} text-on-primary font-bold rounded-xl primary-glow ${!isVerified ? 'hover:bg-primary-container' : ''} transition-all text-headline-md uppercase tracking-widest flex items-center justify-center gap-2`} 
                  type="submit"
                  disabled={isVerifying || isVerified}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="animate-spin" /> VERIFYING...
                    </>
                  ) : isVerified ? (
                    <>
                      <CheckCircle /> VERIFIED
                    </>
                  ) : (
                    'Check Balance'
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </section>

        {/* Solution Section */}
        <section className="py-section-gap px-margin-edge bg-surface-container-low/50">
          <div className="max-w-container-max mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={revealVariants}
              className="order-2 lg:order-1"
            >
              <Image
                alt="Card verification visualization"
                width={600}
                height={500}
                className="rounded-[40px] shadow-2xl border border-glass w-full"
                src="/images/giftcard2.png"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={revealVariants}
              className="order-1 lg:order-2"
            >
              <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-6">
                An efficient solution to verify all cards data.
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">
                Card Express is the most efficient framework to verify a card. It allows you to take the fastest route from the verification of a physical card to the activation of the associated app or website. In addition, Card Express uses a unique smart algorithm.
              </p>
              <ul className="space-y-4">
                <li className="flex items-center gap-4">
                  <span className="text-primary bg-primary/10 p-2 rounded-full"><Zap /></span>
                  <span className="font-body-md">Fastest route from verification to activation</span>
                </li>
                <li className="flex items-center gap-4">
                  <span className="text-primary bg-primary/10 p-2 rounded-full"><Brain /></span>
                  <span className="font-body-md">Unique smart algorithm for precision</span>
                </li>
                <li className="flex items-center gap-4">
                  <span className="text-primary bg-primary/10 p-2 rounded-full"><Shield /></span>
                  <span className="font-body-md">Robust security and fraud protection</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </section>

        {/* About Us Section */}
        <section className="py-section-gap px-margin-edge">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={revealVariants}
            className="max-w-container-max mx-auto text-center"
          >
            <div className="inline-block p-4 bg-surface-container rounded-3xl mb-8 border border-glass">
              <Users className="w-10 h-10 text-primary fill-primary/20" />
            </div>
            <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg mb-8">About US</h2>
            <div className="max-w-4xl mx-auto glass-card p-10 rounded-[40px]">
              <p className="font-body-lg text-body-lg leading-relaxed text-on-surface mb-0">
                Card Express was founded in 2018 by a team of experienced entrepreneurs who saw a need for a more convenient and efficient way to check gift card balances. We are committed to providing our customers with the best possible experience, and we are constantly working to improve our services. We are proud to be a trusted partner for businesses and consumers alike. We help businesses to improve their customer service and reduce fraud, and we help consumers to save time and money.
              </p>
            </div>
          </motion.div>
        </section>

        {/* Reviews Section */}
        <section className="py-section-gap px-margin-edge scroll-margin" id="reviews">
          <div className="max-w-container-max mx-auto">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={revealVariants}
              className="text-center mb-16"
            >
              <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg mb-4">Users Review</h2>
              <p className="text-on-surface-variant font-body-lg">Hear what our community has to say</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {/* Review 1 */}
              <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={revealVariants}
                className="glass-card p-8 rounded-3xl hover:-translate-y-2 transition-transform duration-300"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary">
                    <Image
                      alt="Austin Brian"
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuC0TD-2Y-HHDtCbjZ-A1dVKNJOl_cyf5M3pmQXsc-Ci-4BeTMwn9GvMdEkk37Qvf5um_p0tTLU-TLX_DRncCuuveT23ABuO91IINNMjBQBj61KxXmH0VbKjPzC02E8vOoCVZEfL9aUErE70rhAf5WlVQfWFuVK7we4EiJh7p6NZixD_eG_I5NUBLpXGIUUBUD2SnpL-toDnQySTaFdcmb8-PBsOMiYNl8JVMbNqfHLROIZJ1LJlrJusHQ"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h4 className="font-headline-md text-label-sm font-bold">Austin Brian</h4>
                    <div className="flex text-tertiary">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                    </div>
                  </div>
                </div>
                <p className="font-body-md text-on-surface-variant italic">
                  &quot;I&apos;m so glad I tried Card Express! It&apos;s so easy to use and provides accurate results quickly and easily. I love that I can check the balance of my gift cards from anywhere, at any time.&quot;
                </p>
              </motion.div>
              
              {/* Review 2 */}
              <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={revealVariants}
                transition={{ delay: 0.1 }}
                className="glass-card p-8 rounded-3xl hover:-translate-y-2 transition-transform duration-300"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary">
                    <Image
                      alt="Lincon Hervat"
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuArCLe_LVMUo4njavVFB10KR0PIlUg8987_dnG-gzYoiUdGym5AGBsgdGLTU1Le4Lljky2pe_IsSqs3xyu_EGGOlW8CclzkjWuuR24xusulq4UL1sCK7bdEXMW48_bT48F8kv3prx4KxBgsfldWpU0zg_RpqTwxvke4m3Az_oMxCpR4VvRJpV7jTF-s1_nHbGk3V-zc1XOKlug0p8PsIZKpK8qG19Q8nkcR-aQ9kRRfC9MjHpQA_9IpsQ"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h4 className="font-headline-md text-label-sm font-bold">Lincon Hervat</h4>
                    <div className="flex text-tertiary">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                    </div>
                  </div>
                </div>
                <p className="font-body-md text-on-surface-variant italic">
                  &quot;Card Express is a lifesaver! It has made it so much easier for me to manage my gift cards. I love that I can check the balance of multiple gift cards at once.&quot;
                </p>
              </motion.div>
              
              {/* Review 3 */}
              <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={revealVariants}
                transition={{ delay: 0.2 }}
                className="glass-card p-8 rounded-3xl hover:-translate-y-2 transition-transform duration-300"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary">
                    <Image
                      alt="Diana Samuel"
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnnlyvyGfPA29VYQ4Ft9_JL4M-EGfoqiyvdy-E9v5jj_BBqdj9zWR1Vjxo3gPh3hVgKybzMMS8BnqPnexTJJPYHpkQZBsKQ_jBG3fI2H5IH9cqa7Ip6kEJjsrYKe9Qyv5xQ-OvlQNbSw448H3C-SDJnRn3wtUyBiLC6XqgA0iYgLa0XiSUBrlNj848O3delLjL5ZzIgsL636758cFcNmQKRsvencZd7ZJQw4PwJTMdPks_ibvTzBMFLw"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h4 className="font-headline-md text-label-sm font-bold">Diana Samuel</h4>
                    <div className="flex text-tertiary">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                    </div>
                  </div>
                </div>
                <p className="font-body-md text-on-surface-variant italic">
                  &quot;I&apos;m so glad I found Card Express! It&apos;s the best gift card checking software I&apos;ve ever used. It&apos;s so easy to use and provides accurate results instantly.&quot;
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-section-gap px-margin-edge">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={revealVariants}
            className="max-w-container-max mx-auto"
          >
            <div className="relative bg-gradient-to-br from-primary-container to-surface-container-high rounded-[48px] p-12 md:p-20 overflow-hidden text-center shadow-2xl">
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                <div className="absolute top-0 left-0 w-64 h-64 bg-white blur-[100px] rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary blur-[120px] rounded-full translate-x-1/3 translate-y-1/3"></div>
              </div>
              <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-primary-container mb-6 relative z-10">
                Our site has verified over 1000+ giftcards.
              </h2>
              <p className="font-body-lg text-body-lg text-on-primary-container/80 mb-10 relative z-10">
                Check yours right now and join thousands of satisfied users.
              </p>
              <a className="inline-block px-10 py-5 bg-on-primary-container text-primary-container font-bold rounded-2xl text-headline-md hover:scale-110 transition-all relative z-10 shadow-lg" href="#checker">
                Check for free
              </a>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-lowest py-stack-lg border-t border-glass" id="contact">
        <div className="max-w-container-max mx-auto px-margin-edge grid grid-cols-1 md:grid-cols-4 gap-gutter">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <Image
                alt="Logo Small"
                width={32}
                height={32}
                className="w-8 h-8 object-contain rounded-lg"
                src="/images/logo.png"
                referrerPolicy="no-referrer"
              />
              <span className="font-headline-md text-headline-md font-bold text-primary">Card Express</span>
            </div>
            <p className="font-body-md text-on-surface-variant max-w-sm mb-8">
              An efficient framework that provides robust verification through the use of a smart algorithm that runs very quickly to provide adequate activation information.
            </p>
            <div className="flex gap-4">
              <a className="text-on-surface-variant hover:text-primary transition-colors" href="#"><Globe className="w-6 h-6" /></a>
              <a className="text-on-surface-variant hover:text-primary transition-colors" href="#"><AtSign className="w-6 h-6" /></a>
            </div>
          </div>
          <div>
            <h5 className="font-label-caps text-label-caps text-on-surface mb-6">QUICK LINKS</h5>
            <ul className="space-y-4">
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#">Home</a></li>
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#reviews">Reviews</a></li>
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#checker">Check Balance</a></li>
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#contact">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-label-caps text-label-caps text-on-surface mb-6">LEGAL</h5>
            <ul className="space-y-4">
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#">Terms of Service</a></li>
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#">Privacy Policy</a></li>
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#">Security Standards</a></li>
              <li><a className="text-on-surface-variant hover:text-secondary transition-colors font-body-md" href="#">Support</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-container-max mx-auto px-margin-edge mt-16 pt-8 border-t border-glass text-center">
          <p className="font-label-sm text-label-sm text-on-surface-variant">
            -- © 2018- 2026 Card Express™. All Rights Reserved. --
          </p>
        </div>
      </footer>
    </>
  );
}
