const User = require('../models/User.model');
const Skill = require('../models/Skill.model');

/**
 * AI-powered skill matching algorithm
 * Returns matched users with compatibility scores
 */
const findMatches = async (userId, options = {}) => {
  try {
    const user = await User.findById(userId).populate('skillsOffered');
    
    if (!user) {
      throw new Error('User not found');
    }

    const { limit = 10, minScore = 20 } = options;

    // Get all potential matches
    const potentialMatches = await User.find({
      _id: { $ne: userId },
      isActive: true,
    }).populate('skillsOffered');

    const matches = [];

    for (const candidate of potentialMatches) {
      const score = calculateMatchScore(user, candidate);
      
      if (score.total >= minScore) {
        matches.push({
          user: {
            _id: candidate._id,
            name: candidate.name,
            avatar: candidate.avatar,
            rating: candidate.rating,
            badges: candidate.badges,
          },
          matchScore: score.total,
          breakdown: score.breakdown,
          matchedSkills: score.matchedSkills,
          reasons: score.reasons,
        });
      }
    }

    // Sort by score and limit results
    matches.sort((a, b) => b.matchScore - a.matchScore);
    return matches.slice(0, limit);
  } catch (error) {
    console.error('AI Matcher Error:', error);
    throw error;
  }
};

/**
 * Calculate match score between two users
 */
const calculateMatchScore = (user, candidate) => {
  let totalScore = 0;
  const breakdown = {};
  const matchedSkills = [];
  const reasons = [];

  // 1. Skill Match Score (0-40 points)
  const skillMatchScore = calculateSkillMatch(user, candidate, matchedSkills);
  breakdown.skillMatch = skillMatchScore;
  totalScore += skillMatchScore;
  
  if (skillMatchScore > 20) {
    reasons.push('Strong skill alignment');
  }

  // 2. Rating Score (0-20 points)
  const ratingScore = Math.min(20, (candidate.rating.average / 5) * 20);
  breakdown.rating = Math.round(ratingScore);
  totalScore += ratingScore;
  
  if (candidate.rating.average >= 4.5) {
    reasons.push('Highly rated by community');
  }

  // 3. Availability Overlap (0-20 points)
  const availabilityScore = calculateAvailabilityOverlap(user, candidate);
  breakdown.availability = availabilityScore;
  totalScore += availabilityScore;
  
  if (availabilityScore >= 15) {
    reasons.push('Good schedule compatibility');
  }

  // 4. Activity Score (0-10 points)
  const activityScore = calculateActivityScore(candidate);
  breakdown.activity = activityScore;
  totalScore += activityScore;

  // 5. Badge Bonus (0-10 points)
  const badgeScore = Math.min(10, candidate.badges?.length * 2 || 0);
  breakdown.badges = badgeScore;
  totalScore += badgeScore;
  
  if (badgeScore >= 6) {
    reasons.push('Experienced community member');
  }

  return {
    total: Math.round(totalScore),
    breakdown,
    matchedSkills,
    reasons,
  };
};

/**
 * Calculate skill match between users
 */
const calculateSkillMatch = (user, candidate, matchedSkills) => {
  let score = 0;
  const userWants = user.skillsWanted || [];
  const candidateOffers = candidate.skillsOffered || [];

  // Check if candidate offers what user wants
  for (const wanted of userWants) {
    for (const skill of candidateOffers) {
      const similarity = calculateTextSimilarity(
        wanted.toLowerCase(),
        skill.title?.toLowerCase() || ''
      );
      
      if (similarity > 0.6) {
        score += 20;
        matchedSkills.push({
          wanted,
          offered: skill.title,
          similarity: Math.round(similarity * 100),
        });
      }
    }
  }

  // Check if user offers what candidate wants (mutual benefit)
  const candidateWants = candidate.skillsWanted || [];
  const userOffers = user.skillsOffered || [];

  for (const wanted of candidateWants) {
    for (const skill of userOffers) {
      const similarity = calculateTextSimilarity(
        wanted.toLowerCase(),
        skill.title?.toLowerCase() || ''
      );
      
      if (similarity > 0.6) {
        score += 10; // Bonus for mutual exchange potential
      }
    }
  }

  return Math.min(40, score);
};

/**
 * Calculate text similarity (simple Jaccard similarity)
 */
const calculateTextSimilarity = (str1, str2) => {
  const set1 = new Set(str1.split(/\s+/));
  const set2 = new Set(str2.split(/\s+/));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  // Also check for substring match
  if (str1.includes(str2) || str2.includes(str1)) {
    return 0.8;
  }
  
  return intersection.size / union.size;
};

/**
 * Calculate availability overlap
 */
const calculateAvailabilityOverlap = (user, candidate) => {
  const userSlots = user.availability?.slots || [];
  const candidateSlots = candidate.availability?.slots || [];
  
  if (userSlots.length === 0 || candidateSlots.length === 0) {
    return 10; // Neutral score if no availability set
  }

  let overlappingDays = 0;
  const userDays = userSlots.map(s => s.day);
  const candidateDays = candidateSlots.map(s => s.day);

  for (const day of userDays) {
    if (candidateDays.includes(day)) {
      overlappingDays++;
    }
  }

  return Math.min(20, overlappingDays * 4);
};

/**
 * Calculate activity score based on recent activity
 */
const calculateActivityScore = (user) => {
  const daysSinceLastSeen = Math.floor(
    (Date.now() - new Date(user.lastSeen)) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceLastSeen <= 1) return 10;
  if (daysSinceLastSeen <= 7) return 7;
  if (daysSinceLastSeen <= 30) return 4;
  return 0;
};

/**
 * Find users for a specific skill
 */
const findUsersForSkill = async (skillQuery, options = {}) => {
  const { limit = 10, category, level, minRating = 0 } = options;

  const query = {
    isActive: true,
    $or: [
      { title: { $regex: skillQuery, $options: 'i' } },
      { tags: { $in: [new RegExp(skillQuery, 'i')] } },
    ],
  };

  if (category) query.category = category;
  if (level) query.level = level;
  if (minRating) query['rating.average'] = { $gte: minRating };

  const skills = await Skill.find(query)
    .populate('ownerId', 'name avatar rating badges lastSeen')
    .sort({ 'rating.average': -1, sessionCount: -1 })
    .limit(limit);

  return skills.map(skill => ({
    skill: {
      _id: skill._id,
      title: skill.title,
      category: skill.category,
      level: skill.level,
      creditCost: skill.creditCost,
      rating: skill.rating,
    },
    teacher: skill.ownerId,
  }));
};

module.exports = { findMatches, findUsersForSkill, calculateMatchScore };