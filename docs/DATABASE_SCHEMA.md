# Database Schema Specification (`onkar_portfolio`)

All Mongoose schemas are defined in `server/src/models/mongooseSchemas.js` with explicit collection names, schema validation, timestamps (`createdAt`, `updatedAt`), unique constraints, and compound indexes.

---

## 1. `admins` (`AdminModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `email` | String | required, unique, lowercase, regex email |
| `passwordHash` | String \| null | bcryptjs hash (never returned in API responses) |
| `role` | String | enum `['admin']`, default `'admin'` |
| `lastLoginAt` | Date \| null | Updated on successful admin login |

## 2. `profiles` (`ProfileModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `key` | String | unique, index, default `'primary'` |
| `fullName`, `shortName`, `professionalTitle` | String | `fullName` & `professionalTitle` required |
| `animatedRoles` | String[] | Hero typewriter/rotating roles |
| `tagline`, `heroDescription`, `aboutIntro` | String | Public hero and about copy |
| `technicalInterests`, `developmentPhilosophy`, `careerGoals` | String | About detail blocks |
| `location`, `phone`, `email`, `linkedinUrl`, `githubUrl`, `githubUsername`, `avatarUrl` | String | Contact & profile metadata |
| `showAvailability`, `availabilityText` | Boolean / String | Availability badge control |

## 3. `projects` (`ProjectModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `slug` | String | required, unique, lowercase, URL-safe regex |
| `name`, `shortDescription`, `detailedDescription` | String | `name` & `shortDescription` required |
| `category` | String | required, indexed |
| `status` | String | enum `['Live', 'Completed', 'In Development']` |
| `technologies`, `features`, `screenshots` | String[] | Arrays of trimmed strings |
| `challenges`, `solutions`, `liveUrl`, `githubUrl`, `thumbnailUrl` | String | Project showcase fields |
| `featured`, `published` | Boolean | indexed |
| `order`, `views` | Number | min `0` |
| **Compound Indexes** | | `{ published: 1, featured: -1, order: 1 }`, `{ category: 1, published: 1, order: 1 }` |

## 4. `skillcategories` (`SkillCategoryModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `slug` | String | required, unique, lowercase |
| `name` | String | required, unique |
| `description` | String | maxlength 240 |
| `order` | Number | indexed (`{ order: 1 }`), min `0` |

## 5. `skills` (`SkillModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `name` | String | required, minlength 1, maxlength 80 |
| `category` | String | required, indexed |
| `description`, `level` | String | optional metadata |
| `order` | Number | min `0` |
| **Compound Index** | | `{ category: 1, order: 1 }` |

## 6. `education` (`EducationModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `degree`, `institution`, `period` | String | required |
| `score`, `grade`, `description` | String | optional |
| `status` | String | enum `['Completed', 'In Progress']` |
| `order` | Number | indexed (`{ order: 1 }`) |

## 7. `training` (`TrainingModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `program`, `organization` | String | required |
| `location`, `period`, `status`, `description` | String | optional |
| `topics` | String[] | list of covered topics |
| `order` | Number | indexed (`{ order: 1 }`) |

## 8. `experience` (`ExperienceModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `title`, `context`, `period` | String | required |
| `type`, `summary` | String | optional |
| `highlights` | String[] | bullet highlights |
| `order` | Number | indexed (`{ order: 1 }`) |

## 9. `achievements` (`AchievementModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `title` | String | required |
| `category`, `description` | String | optional |
| `order` | Number | indexed (`{ order: 1 }`) |

## 10. `contactmessages` (`ContactMessageModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `fullName` | String | required, 2–120 chars |
| `email` | String | required, indexed, lowercase, regex email |
| `subject` | String | required, 3–180 chars |
| `message` | String | required, 10–3000 chars |
| `status` | String | enum `['unread', 'read', 'replied', 'archived']`, indexed |
| **Compound Index** | | `{ status: 1, createdAt: -1 }` |

## 11. `resumes` (`ResumeModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `key` | String | unique, index, default `'primary'` |
| `fileName` | String | required |
| `fileUrl`, `version`, `summary` | String | optional |
| `downloads` | Number | min `0` |

## 12. `media` (`MediaModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `fileName`, `originalName`, `mimeType`, `url`, `uploadedAt` | String | required |
| `sizeBytes` | Number | min `0` |
| `category` | String | enum `['image', 'resume', 'project']`, indexed |
| `storageProvider` | String | enum `['cloudinary', 'local-disk']` |
| **Compound Index** | | `{ category: 1, uploadedAt: -1 }` |

## 13. `sitesettings` (`SiteSettingsModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `key` | String | unique, index, default `'primary'` |
| `siteTitle` | String | required |
| `metaDescription`, `seoKeywords`, `brandMark`, `footerTagline` | String | SEO & branding |
| `defaultTheme` | String | enum `['dark', 'light']` |
| `enableAnimations`, `maintenanceMode` | Boolean | feature toggles |
| `aiConfig` | Object | `enabled`, `assistantName`, `greeting`, `preferredProvider`, `maxTurnsPerSession`, `dailyLimit` |

## 14. `analytics` (`AnalyticsModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `type` | String | enum `['visit', 'project_view', 'resume_download', 'contact_submission']`, indexed |
| `path`, `targetId`, `source` | String | sanitized path/referrer metadata |
| `dateKey`, `timestamp` | String | required, `dateKey` indexed |
| **Compound Index** | | `{ type: 1, dateKey: -1 }` |

## 15. `activitylogs` (`ActivityLogModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `action`, `entity` | String | required |
| `details` | String | maxlength 300 |
| `timestamp` | String | required, indexed |

## 16. `testimonials` (`TestimonialModel`)
| Field | Type | Constraints / Index |
| --- | --- | --- |
| `id` | String | required, unique, index |
| `authorName` | String | required, 2–120 chars |
| `authorRole`, `organization`, `avatarUrl` | String | optional |
| `quote` | String | required, 10–1200 chars |
| `rating` | Number | min `1`, max `5`, default `5` |
| `published` | Boolean | default `false`, indexed |
| `order` | Number | min `0` |
| **Compound Index** | | `{ published: 1, order: 1 }` |

---

## Auxiliary Operational Collections
- `aiusagelogs` (`AiUsageLogModel`): Records server-side AI request latency/status without storing private user PII.
- `portfoliostates` (`PortfolioStateModel`): Snapshot document used for fast cold-start hydration on Vercel serverless functions alongside the normalized 16 collections.
