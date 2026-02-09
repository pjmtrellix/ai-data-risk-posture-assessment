# CTI-CMM Self-Assessment Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19.1.0-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![AWS](https://img.shields.io/badge/AWS-CloudFormation-orange.svg)](https://aws.amazon.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)

## 🎯 Overview

The **Cyber Threat Intelligence Capability Maturity Model (CTI-CMM) Self-Assessment Platform** is an enterprise-grade web application that enables organizations to evaluate and improve their cyber threat intelligence capabilities. Built with modern web technologies and deployed on AWS infrastructure, this platform provides comprehensive assessment tools, advanced analytics, and actionable insights for security teams.

### Key Features

- **📊 Dual Assessment Modes**
  - Quick Assessment: 11 strategic questions for rapid evaluation
  - Full Assessment: 230+ detailed questions for comprehensive analysis
  
- **🎨 Interactive Visualizations**
  - Real-time radar charts showing maturity across 5 domains
  - Historical trend analysis with progress tracking
  - Industry benchmark comparisons
  
- **📈 Advanced Analytics**
  - AI-powered recommendations based on assessment results
  - Gap analysis and prioritized improvement roadmaps
  - Peer organization benchmarking
  
- **📄 Multi-Format Exports**
  - Professional PDF reports with branding
  - Excel spreadsheets for detailed analysis
  - JSON format for system integration
  
- **🔒 Enterprise Security**
  - AWS WAF protection
  - Data encryption at rest and in transit
  - Session management with automatic recovery
  - Input sanitization and validation

## 🏗️ Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        A[React SPA] --> B[CloudFront CDN]
    end
    
    subgraph "API Layer"
        B --> C[API Gateway]
        C --> D[Lambda Functions]
    end
    
    subgraph "Data Layer"
        D --> E[DynamoDB]
        D --> F[S3 Exports]
    end
    
    subgraph "Security & Monitoring"
        G[AWS WAF] --> B
        H[CloudWatch] --> C
        H --> D
        I[X-Ray] --> D
    end
    
    style A fill:#61DAFB
    style B fill:#FF9900
    style C fill:#FF9900
    style D fill:#FF9900
    style E fill:#4B82C3
    style F fill:#569A31
    style G fill:#DD344C
    style H fill:#2C5282
    style I fill:#FF9900
```

### Component Architecture

```mermaid
graph LR
    subgraph "Frontend Components"
        A[App.tsx] --> B[Router]
        B --> C[Pages]
        C --> D[Landing Page]
        C --> E[Registration Page]
        C --> F[Assessment Page]
        C --> G[Results Page]
        
        H[State Store] --> C
        I[API Client] --> H
        
        J[UI Components] --> C
        K[Form Components] --> E
        K --> F
        L[Chart Components] --> G
    end
    
    subgraph "Utilities"
        M[Analytics Engine] --> G
        N[Export Utilities] --> G
        O[Sanitization] --> E
        O --> F
    end
    
    style A fill:#61DAFB
    style H fill:#764ABC
    style I fill:#4B82C3
```

### Data Flow Architecture

```mermaid
flowchart TD
    A[User Input] --> B{Validation}
    B -->|Valid| C[Session Storage]
    B -->|Invalid| D[Error Message]
    
    C --> E[Zustand Store]
    E --> F[API Client]
    F --> G[API Gateway]
    
    G --> H{Lambda Router}
    H --> I[Submit Assessment]
    H --> J[Get Assessment]
    H --> K[List Assessments]
    H --> L[Get Benchmarks]
    
    I --> M[DynamoDB Write]
    J --> N[DynamoDB Read]
    K --> N
    L --> N
    
    N --> O[Response Processing]
    O --> P[Update Store]
    P --> Q[Re-render UI]
    
    style A fill:#90EE90
    style E fill:#764ABC
    style G fill:#FF9900
    style M fill:#4B82C3
    style N fill:#4B82C3
```

## 💻 Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.1.0 | UI Framework |
| TypeScript | 5.8.3 | Type Safety |
| Vite | 5.4.11 | Build Tool |
| Tailwind CSS | 3.4.17 | Styling |
| Zustand | 5.0.7 | State Management |
| React Router | 7.7.1 | Navigation |
| React Hook Form | 7.61.1 | Form Management |
| Zod | 4.0.14 | Schema Validation |
| Recharts | 3.1.0 | Data Visualization |
| Framer Motion | 12.23.12 | Animations |
| jsPDF | 3.0.1 | PDF Generation |
| xlsx | 0.18.5 | Excel Export |

### Backend
| Technology | Purpose |
|------------|---------|
| AWS Lambda | Serverless Functions |
| API Gateway | REST API Management |
| DynamoDB | NoSQL Database |
| S3 | Static Hosting & File Storage |
| CloudFront | CDN & Caching |
| CloudFormation | Infrastructure as Code |
| Node.js 18+ | Lambda Runtime |

### DevOps & Security
| Technology | Purpose |
|------------|---------|
| AWS WAF | Web Application Firewall |
| CloudWatch | Logging & Monitoring |
| X-Ray | Distributed Tracing |
| IAM | Access Management |
| Route 53 | DNS Management |
| ACM | SSL/TLS Certificates |

## 🔄 Sequence Diagrams

### User Registration Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant S as Session Storage
    participant Z as Zustand Store
    participant V as Validator
    
    U->>F: Enter registration info
    F->>V: Validate input
    V-->>F: Validation result
    
    alt Valid Input
        F->>Z: Update store
        Z->>S: Persist to session
        S-->>Z: Confirmation
        Z-->>F: State updated
        F->>U: Navigate to assessment
    else Invalid Input
        F->>U: Show error message
    end
```

### Assessment Submission Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API Client
    participant G as API Gateway
    participant L as Lambda
    participant D as DynamoDB
    participant S as S3
    
    U->>F: Complete assessment
    F->>F: Calculate scores
    F->>A: Submit assessment
    A->>G: POST /assessments
    G->>L: Invoke submit-assessment
    L->>L: Validate data
    L->>D: Store assessment
    D-->>L: Confirmation
    
    par Export Generation
        L->>S: Generate PDF
        S-->>L: PDF URL
    and Analytics
        L->>L: Generate analytics
    end
    
    L-->>G: Response with ID
    G-->>A: 200 OK
    A-->>F: Update store
    F->>U: Show results page
```

### Results Retrieval Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API Client
    participant G as API Gateway
    participant L as Lambda
    participant D as DynamoDB
    participant B as Benchmark Lambda
    
    U->>F: View results
    F->>A: Get assessment
    A->>G: GET /assessments/{id}
    G->>L: Invoke get-assessment
    L->>D: Query by ID
    D-->>L: Assessment data
    
    par Benchmark Data
        L->>B: Get benchmarks
        B->>D: Query benchmarks
        D-->>B: Benchmark data
        B-->>L: Processed benchmarks
    end
    
    L->>L: Merge data
    L-->>G: Complete response
    G-->>A: 200 OK
    A-->>F: Update store
    F->>U: Display results
```

## 🚀 Deployment

### Prerequisites

```bash
# Required tools
node --version  # 18+ required
npm --version   # 8+ required
aws --version   # AWS CLI v2 required
jq --version    # JSON processor required

# AWS Configuration
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Default region: us-east-1
# Default output format: json
```

### Quick Start

```bash
# Clone the repository
git clone https://github.com/your-org/cti-assessment.git
cd cti-assessment

# Install dependencies
cd cti-assessment
npm install

# Start development server
npm run dev
# Application runs at http://localhost:5173
```

### 🔧 Deployment Options

#### Option 1: EC2-Based Deployment (Recommended for Production)

This deployment creates Ubuntu EC2 instances with nginx, Application Load Balancer, and Auto Scaling Groups.

```bash
# Navigate to infrastructure directory
cd cti-assessment/infrastructure

# Deploy to development environment
./deploy-ec2-assessment.sh dev us-east-1 cti-assessment-ec2-dev deploy

# Deploy to staging
./deploy-ec2-assessment.sh staging us-east-1 cti-assessment-ec2-staging deploy

# Deploy to production
./deploy-ec2-assessment.sh prod us-east-1 cti-assessment-ec2-prod deploy
```

**EC2 Architecture:**

```mermaid
graph TB
    subgraph "EC2 Deployment"
        A[Route 53] --> B[ALB]
        B --> C[Target Group]
        C --> D[EC2 Instance 1]
        C --> E[EC2 Instance 2]
        C --> F[EC2 Instance N]
        
        D --> G[nginx]
        E --> H[nginx]
        F --> I[nginx]
        
        G --> J[React App]
        H --> K[React App]
        I --> L[React App]
        
        M[Auto Scaling Group] --> C
        N[CloudWatch] --> M
    end
    
    style A fill:#FF9900
    style B fill:#FF9900
    style M fill:#4B82C3
```

#### Option 2: CloudFront-Based Deployment (Best for Global Distribution)

This deployment uses S3 static hosting with CloudFront CDN for global distribution.

```bash
# Navigate to infrastructure directory
cd cti-assessment/infrastructure

# Deploy to development environment
./deploy-full-assessment.sh dev us-east-1 cti-assessment-full-dev deploy

# Deploy to staging
./deploy-full-assessment.sh staging us-east-1 cti-assessment-full-staging deploy

# Deploy to production
./deploy-full-assessment.sh prod us-east-1 cti-assessment-full-prod deploy
```

**CloudFront Architecture:**

```mermaid
graph TB
    subgraph "CloudFront Deployment"
        A[Route 53] --> B[CloudFront Distribution]
        B --> C[S3 Origin]
        C --> D[React Static Files]
        
        B --> E[Edge Locations]
        E --> F[US East]
        E --> G[Europe]
        E --> H[Asia Pacific]
        
        I[WAF] --> B
        J[CloudWatch] --> B
    end
    
    style A fill:#FF9900
    style B fill:#FF9900
    style C fill:#569A31
    style I fill:#DD344C
```

### 📦 Build and Deploy Frontend

```bash
# Build and deploy frontend to S3
cd cti-assessment/scripts
./build-and-deploy.sh dev    # Development
./build-and-deploy.sh staging # Staging
./build-and-deploy.sh prod   # Production
```

### 🔄 Infrastructure Management

```bash
# Validate CloudFormation template
./deploy-ec2-assessment.sh dev us-east-1 cti-assessment-ec2-dev validate

# Update existing stack
./deploy-ec2-assessment.sh dev us-east-1 cti-assessment-ec2-dev update

# Delete stack
./deploy-ec2-assessment.sh dev us-east-1 cti-assessment-ec2-dev delete
```

## 📡 API Documentation

### Base URLs

| Environment | URL |
|------------|-----|
| Development | `https://api-dev.cti-assessment.example.com` |
| Staging | `https://api-staging.cti-assessment.example.com` |
| Production | `https://api.cti-assessment.example.com` |

### Endpoints

#### Submit Assessment
```http
POST /assessments
Content-Type: application/json

{
  "userInfo": {
    "organizationName": "string",
    "industry": "string",
    "organizationSize": "string",
    "email": "string"
  },
  "responses": [
    {
      "questionId": "string",
      "answer": "string",
      "score": number,
      "domain": "string"
    }
  ],
  "assessmentType": "quick" | "full"
}
```

#### Get Assessment
```http
GET /assessments/{assessmentId}

Response:
{
  "assessmentId": "string",
  "timestamp": "string",
  "userInfo": {...},
  "domainScores": [...],
  "overallScore": number,
  "analytics": {...},
  "benchmarks": {...}
}
```

#### List Assessments
```http
GET /assessments?email={email}&limit={limit}

Response:
{
  "assessments": [...],
  "nextToken": "string"
}
```

#### Get Benchmarks
```http
GET /benchmarks?industry={industry}&size={size}

Response:
{
  "industryAverage": {...},
  "percentile": number,
  "peerComparison": {...}
}
```

## ⚙️ Configuration

### Environment Variables

Create `.env` files for each environment:

```bash
# .env.development
VITE_API_URL=https://api-dev.cti-assessment.example.com
VITE_ENVIRONMENT=development
VITE_ENABLE_ANALYTICS=false

# .env.production
VITE_API_URL=https://api.cti-assessment.example.com
VITE_ENVIRONMENT=production
VITE_ENABLE_ANALYTICS=true
```

### AWS Parameter Store

Parameters are stored in AWS Systems Manager Parameter Store:

```bash
# View parameters
aws ssm get-parameters-by-path \
  --path "/cti-assessment/dev" \
  --recursive \
  --with-decryption

# Set parameter
aws ssm put-parameter \
  --name "/cti-assessment/dev/api-key" \
  --value "your-api-key" \
  --type "SecureString"
```

## 📊 Monitoring & Logging

### CloudWatch Dashboards

The application automatically creates CloudWatch dashboards for monitoring:

- **Application Metrics**: Request rates, error rates, latency
- **Lambda Metrics**: Invocations, duration, throttles
- **DynamoDB Metrics**: Read/write capacity, throttles
- **API Gateway Metrics**: 4XX/5XX errors, latency

### Viewing Logs

```bash
# View Lambda logs
aws logs tail /aws/lambda/cti-assessment-submit-dev --follow

# View API Gateway logs
aws logs tail /aws/api-gateway/cti-assessment-dev --follow

# Export logs to S3
aws logs create-export-task \
  --log-group-name /aws/lambda/cti-assessment-submit-dev \
  --from 1234567890000 \
  --to 1234567899999 \
  --destination cti-logs-bucket \
  --destination-prefix lambda-logs/
```

### X-Ray Tracing

Enable distributed tracing for debugging:

```bash
# View traces
aws xray get-trace-summaries \
  --time-range-type LastHour \
  --query "TraceSummaries[?ServiceNames[?contains(@, 'cti-assessment')]]"
```

## 🧪 Testing

### Unit Tests

```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Integration Tests

```bash
# Run integration tests
npm run test:integration

# Test specific endpoint
npm run test:api -- --endpoint=submit-assessment
```

### E2E Tests

```bash
# Run E2E tests
npm run test:e2e

# Run E2E tests in headed mode
npm run test:e2e:headed
```

## 🔒 Security

### Security Features

- **Input Validation**: All inputs sanitized using Zod schemas
- **XSS Protection**: React's built-in XSS protection + custom sanitization
- **CSRF Protection**: Token-based CSRF protection
- **Rate Limiting**: API Gateway throttling (1000 req/s burst, 500 req/s sustained)
- **WAF Rules**: OWASP Top 10 protection rules
- **Encryption**: TLS 1.2+ for transit, AES-256 for storage
- **Session Management**: Secure session handling with automatic timeout

### Security Scanning

```bash
# Run security audit
npm audit

# Fix vulnerabilities
npm audit fix

# Run SAST scan
npm run security:scan

# Check dependencies for vulnerabilities
npm run check:dependencies
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Deployment Fails with Permission Error

```bash
# Solution: Ensure IAM permissions
aws iam attach-user-policy \
  --user-name your-user \
  --policy-arn arn:aws:iam::aws:policy/PowerUserAccess
```

#### 2. Lambda Function Timeout

```bash
# Increase timeout in CloudFormation template
Timeout: 30  # Increase from default 15 seconds
```

#### 3. CORS Errors

```javascript
// Ensure API Gateway CORS configuration
{
  "headers": {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  }
}
```

#### 4. DynamoDB Throttling

```bash
# Increase read/write capacity
aws dynamodb update-table \
  --table-name cti-assessments \
  --provisioned-throughput ReadCapacityUnits=10,WriteCapacityUnits=10
```

### Debug Mode

Enable debug mode for detailed logging:

```bash
# Frontend debugging
localStorage.setItem('DEBUG', 'true')

# Lambda debugging
export DEBUG=true
export LOG_LEVEL=debug
```

## 📈 Performance Optimization

### Frontend Optimization

- **Code Splitting**: Automatic route-based code splitting
- **Lazy Loading**: Components loaded on demand
- **Image Optimization**: WebP format with fallbacks
- **Bundle Analysis**: `npm run analyze`
- **Caching Strategy**: CloudFront with 24-hour TTL

### Backend Optimization

- **Lambda Cold Starts**: Provisioned concurrency for critical functions
- **DynamoDB Indexes**: GSI for common query patterns
- **API Caching**: 5-minute TTL for read operations
- **Connection Pooling**: Reuse DynamoDB connections

## 🤝 Contributing

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Run `npm run lint` before committing
- **Prettier**: Format code with `npm run format`
- **Commit Messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/)

