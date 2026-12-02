# GarCity Development Seed Accounts Reference

All non-admin development accounts use the common development password:
**`GarCityPassword2026!`**

The Super Admin account uses the secure credentials configured in `.env`:
**`SuperAdmin@GarCity2026!`**

---

### 1. Super Admin Account (1 Account)
| Role | Email | Password | Status | Notes |
|---|---|---|---|---|
| **Super Admin** | `admin@garcity.com` | `SuperAdmin@GarCity2026!` | `APPROVED` | Full platform access, audit logs, approvals |

---

### 2. Buyer Accounts (3 Accounts)
| Role | Name | Email | Phone | Status |
|---|---|---|---|---|
| **Buyer 1** | Aarav Sharma | `aarav.sharma@garcity.com` | `+91 98250 11001` | `APPROVED` |
| **Buyer 2** | Priya Mehta | `priya.mehta@garcity.com` | `+91 98250 11002` | `APPROVED` |
| **Buyer 3** | Rohan Desai | `rohan.desai@garcity.com` | `+91 98250 11003` | `APPROVED` |

---

### 3. Seller Accounts (3 Accounts)
| Role | Name | Email | Phone | Status | Notes |
|---|---|---|---|---|---|
| **Seller 1** | Vikram Patel | `vikram.patel@garcity.com` | `+91 98250 22001` | `APPROVED` | Owns luxury Bodakdev flat & Bopal villa |
| **Seller 2** | Ananya Joshi | `ananya.joshi@garcity.com` | `+91 98250 22002` | `APPROVED` | Owns SG Highway corporate office |
| **Seller 3** | Suresh Shah | `suresh.shah@garcity.com` | `+91 98250 22003` | `PENDING` | Test account for pending approval flow |

---

### 4. Broker Accounts (3 Accounts)
| Role | Name | Agency | Email | Status |
|---|---|---|---|---|
| **Broker 1** | Rajesh Vora | Gujarat Elite Realty | `rajesh.realty@garcity.com` | `APPROVED` |
| **Broker 2** | Manish Pandya | Apex Property Hub | `manish.broker@garcity.com` | `APPROVED` |
| **Broker 3** | Kiran Thakkar | Kiran Associates | `kiran.consult@garcity.com` | `APPROVED` |

---

### 5. Developer Accounts (3 Accounts)
| Role | Entity | Email | Status | Notes |
|---|---|---|---|---|
| **Developer 1** | Shivalik Real Estate Group | `shivalik.dev@garcity.com` | `APPROVED` | Shivalik Skydale project |
| **Developer 2** | Sun Builders & Infra | `sun.builders@garcity.com` | `APPROVED` | Commercial & residential developments |
| **Developer 3** | GreenTech Habitat Infra | `greentech.dev@garcity.com` | `REJECTED` | Test account for rejection & resubmission |

---

### 6. Legal Consultant Accounts (3 Accounts)
| Role | Name | Bar Council No. | Email | Fee | Status |
|---|---|---|---|---|---|
| **Legal Consultant 1** | Adv. Harish Trivedi | `G/2004/1102` | `advocate.harish@garcity.com` | ₹3,500 | `APPROVED` |
| **Legal Consultant 2** | Adv. Meena Solanki | `G/2012/3421` | `advocate.meena@garcity.com` | ₹2,500 | `APPROVED` |
| **Legal Consultant 3** | Adv. Bhavesh Chauhan | `G/2017/5512` | `advocate.bhavesh@garcity.com` | ₹1,800 | `APPROVED` |

---

### Running Database Migrations & Reseeding
To re-seed development data anytime:
```bash
cd backend
npm run db:seed
```
