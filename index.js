// Love Calculator JavaScript
class LoveCalculator {
    constructor() {
        this.form = document.getElementById('loveCalculatorForm');
        this.popup = document.getElementById('loveScorePopup');
        this.scoreDisplay = document.getElementById('loveScoreValue');
        this.messageDisplay = document.getElementById('loveMessage');
        
        this.init();
    }

    init() {
        this.attachEventListeners();
        this.setupFormValidation();
    }

    attachEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Close popup when clicking outside and reset form
        this.popup.addEventListener('click', (e) => {
            if (e.target === this.popup) {
                this.resetForm();
                this.closePopup();
            }
        });

        // Close popup with Escape key and reset form on any key press
        document.addEventListener('keydown', (e) => {
            if (this.popup.style.display === 'flex') {
                if (e.key === 'Escape') {
                    this.closePopup();
                } else {
                    // Reset form on any key press when popup is open
                    this.resetForm();
                    this.closePopup();
                }
            }
        });
    }

    setupFormValidation() {
        const inputs = this.form.querySelectorAll('input[required], select[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const isValid = value.length > 0;
        
        if (!isValid) {
            this.showFieldError(field, 'This field is required');
        } else {
            this.clearFieldError(field);
        }
        
        return isValid;
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #e2557b;
            font-size: 0.8rem;
            margin-top: 0.3rem;
            animation: fadeIn 0.3s ease-out;
        `;
        
        field.parentNode.appendChild(errorDiv);
        field.style.borderColor = '#e2557b';
    }

    clearFieldError(field) {
        const errorDiv = field.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
        field.style.borderColor = '#e2557b';
    }

    handleFormSubmit(event) {
        event.preventDefault();
        
        // Validate all required fields
        const requiredFields = this.form.querySelectorAll('input[required], select[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        if (!isValid) {
            return;
        }
        
        // Get form data
        const formData = this.getFormData();
        
        // Calculate love score
        const result = this.calculateLoveScore(formData);
        
        // Display result
        this.showResult(result);
    }

    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                if (Array.isArray(data[key])) {
                    data[key].push(value);
                } else {
                    data[key] = [data[key], value];
                }
            } else {
                data[key] = value;
            }
        }
        
        return data;
    }

    calculateLoveScore(data) {
        // Base random score (60-100 for better user experience)
        let score = Math.floor(Math.random() * 41) + 60;
        
        // Apply bonuses based on form data
        score += this.calculateZodiacBonus(data.zodiacSign, data.theirZodiacSign);
        score += this.calculateBirthdayBonus(data.birthday, data.theirBirthday);
        score += this.calculateHobbiesBonus(data.hobbies, data.theirHobbies);
        score += this.calculateNameBonus(data.yourName, data.theirName);
        
        // Ensure score stays within 1-100 range
        score = Math.max(1, Math.min(100, score));
        
        return {
            score: score,
            message: this.getLoveMessage(score),
            details: this.getScoreDetails(data)
        };
    }

    calculateZodiacBonus(zodiac1, zodiac2) {
        const compatiblePairs = [
            ['Aries', 'Leo'], ['Aries', 'Sagittarius'],
            ['Taurus', 'Virgo'], ['Taurus', 'Capricorn'],
            ['Gemini', 'Libra'], ['Gemini', 'Aquarius'],
            ['Cancer', 'Scorpio'], ['Cancer', 'Pisces'],
            ['Leo', 'Aries'], ['Leo', 'Sagittarius'],
            ['Virgo', 'Taurus'], ['Virgo', 'Capricorn'],
            ['Libra', 'Gemini'], ['Libra', 'Aquarius'],
            ['Scorpio', 'Cancer'], ['Scorpio', 'Pisces'],
            ['Sagittarius', 'Aries'], ['Sagittarius', 'Leo'],
            ['Capricorn', 'Taurus'], ['Capricorn', 'Virgo'],
            ['Aquarius', 'Gemini'], ['Aquarius', 'Libra'],
            ['Pisces', 'Cancer'], ['Pisces', 'Scorpio']
        ];
        
        const pair = [zodiac1, zodiac2].sort();
        return compatiblePairs.some(p => p[0] === pair[0] && p[1] === pair[1]) ? 15 : 0;
    }

    calculateBirthdayBonus(birthday1, birthday2) {
        if (!birthday1 || !birthday2) return 0;
        
        const date1 = new Date(birthday1);
        const date2 = new Date(birthday2);
        
        // Same month bonus
        if (date1.getMonth() === date2.getMonth()) {
            return 10;
        }
        
        // Close birthdays (within 30 days)
        const diffTime = Math.abs(date2 - date1);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 30 ? 5 : 0;
    }

    calculateHobbiesBonus(hobbies1, hobbies2) {
        if (!hobbies1 || !hobbies2) return 0;
        
        const hobbies1Array = Array.isArray(hobbies1) ? hobbies1 : [hobbies1];
        const hobbies2Array = Array.isArray(hobbies2) ? hobbies2 : [hobbies2];
        
        const commonHobbies = hobbies1Array.filter(hobby => 
            hobbies2Array.includes(hobby)
        );
        
        return commonHobbies.length * 5; // 5 points per common hobby
    }

    calculateNameBonus(name1, name2) {
        if (!name1 || !name2) return 0;
        
        // Simple name compatibility (same length, similar letters)
        const len1 = name1.length;
        const len2 = name2.length;
        
        if (len1 === len2) return 5;
        if (Math.abs(len1 - len2) <= 2) return 3;
        
        return 0;
    }

    getLoveMessage(score) {
        const messages = {
            90: "Soulmates! You're made for each other! 💕",
            80: "Perfect match! Love is in the air! 💖",
            70: "You two are meant to be! ❤️",
            60: "Things are looking good! 💝",
            50: "There's a spark between you! 💫",
            40: "You might have a chance! 🌟",
            30: "Not looking great, but don't lose hope! 🤞",
            20: "Keep dreaming... 💭",
            10: "Maybe in your dreams! 😅",
            0: "Better luck next time! 🍀"
        };
        
        for (let threshold in messages) {
            if (score >= threshold) {
                return messages[threshold];
            }
        }
        
        return "Interesting chemistry! 🤔";
    }

    getScoreDetails(data) {
        const details = [];
        
        if (data.zodiacSign && data.theirZodiacSign) {
            details.push(`Zodiac compatibility: ${data.zodiacSign} & ${data.theirZodiacSign}`);
        }
        
        if (data.hobbies && data.theirHobbies) {
            const hobbies1 = Array.isArray(data.hobbies) ? data.hobbies : [data.hobbies];
            const hobbies2 = Array.isArray(data.theirHobbies) ? data.theirHobbies : [data.theirHobbies];
            const common = hobbies1.filter(h => hobbies2.includes(h));
            if (common.length > 0) {
                details.push(`Shared interests: ${common.join(', ')}`);
            }
        }
        
        return details;
    }

    showResult(result) {
        this.scoreDisplay.textContent = `${result.score}%`;
        this.messageDisplay.textContent = result.message;
        
        // Add details if available
        if (result.details.length > 0) {
            const detailsDiv = document.createElement('div');
            detailsDiv.className = 'score-details';
            detailsDiv.style.cssText = `
                margin-top: 1rem;
                font-size: 0.9rem;
                color: #666;
                font-style: italic;
            `;
            detailsDiv.innerHTML = result.details.join('<br>');
            this.messageDisplay.appendChild(detailsDiv);
        }
        
        this.popup.style.display = 'flex';
        
        // Add celebration animation
        this.addCelebrationAnimation(result.score);
    }

    addCelebrationAnimation(score) {
        if (score >= 80) {
            // Add extra hearts for high scores
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    this.createFloatingHeart();
                }, i * 200);
            }
        }
    }

    createFloatingHeart() {
        const heart = document.createElement('div');
        heart.className = 'celebration-heart';
        heart.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            background: linear-gradient(135deg, #e2557b, #ff88aa);
            clip-path: polygon(50% 0%, 100% 38%, 78% 100%, 50% 80%, 22% 100%, 0% 38%);
            z-index: 1001;
            pointer-events: none;
            animation: celebrationFloat 3s ease-out forwards;
        `;
        
        heart.style.left = Math.random() * window.innerWidth + 'px';
        heart.style.top = window.innerHeight + 'px';
        
        document.body.appendChild(heart);
        
        setTimeout(() => heart.remove(), 3000);
    }

    resetForm() {
        this.form.reset();
        
        // Clear any field errors
        const errorDivs = this.form.querySelectorAll('.field-error');
        errorDivs.forEach(div => div.remove());
        
        // Reset field borders
        const inputs = this.form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.style.borderColor = '#e2557b';
        });
    }

    closePopup() {
        this.popup.style.display = 'none';
    }
}

// Add celebration animation CSS
const celebrationCSS = `
@keyframes celebrationFloat {
    0% {
        transform: translateY(0) scale(0);
        opacity: 1;
    }
    50% {
        transform: translateY(-100px) scale(1);
        opacity: 1;
    }
    100% {
        transform: translateY(-200px) scale(0);
        opacity: 0;
    }
}
`;

const style = document.createElement('style');
style.textContent = celebrationCSS;
document.head.appendChild(style);

// Initialize the Love Calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LoveCalculator();
});

// Global function for closing popup (for onclick handlers)
function closeLoveScorePopup() {
    const popup = document.getElementById('loveScorePopup');
    const form = document.getElementById('loveCalculatorForm');
    if (popup) {
        popup.style.display = 'none';
        // Reset form when close button is clicked
        if (form) {
            form.reset();
            // Clear any field errors
            const errorDivs = form.querySelectorAll('.field-error');
            errorDivs.forEach(div => div.remove());
            
            // Reset field borders
            const inputs = form.querySelectorAll('input, select');
            inputs.forEach(input => {
                input.style.borderColor = '#e2557b';
            });
        }
    }
}