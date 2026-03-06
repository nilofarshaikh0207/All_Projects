import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

interface GuidelineSection {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  color: string;
  description: string;
  steps: GuidelineStep[];
}

interface GuidelineStep {
  stepNumber: number;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  tips?: string[];
  externalLink?: { label: string; url: string };
}

@Component({
  selector: 'app-tango-guideline',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="guideline-wrapper">

      <!-- Overview Cards Row (Now the main entry point) -->
      <div class="overview-strip sticky-overview">
        <div class="overview-card" *ngFor="let section of sections" 
             [style.--accent]="section.color"
             [class.active]="activeSection === section.id"
             (click)="scrollToSection(section.id)">
          <div class="overview-icon">
            <i class="bi" [ngClass]="section.icon"></i>
          </div>
          <div class="overview-info">
            <div class="overview-title">{{ section.title }}</div>
          </div>
        </div>
        <!-- Running the Application card -->
        <div class="overview-card"
             [style.--accent]="'#0bc5ea'"
             [class.active]="activeSection === 'running'"
             (click)="scrollToSection('running')">
          <div class="overview-icon">
            <i class="bi bi-play-circle-fill"></i>
          </div>
          <div class="overview-info">
            <div class="overview-title">Run Application</div>
          </div>
        </div>
      </div>

      <!-- Main Content Sections -->
      <div class="sections-container">
        <div *ngFor="let section of sections; let i = index" class="section-block" [id]="section.id">

          <!-- Section Header -->
          <div class="section-header" [style.--accent]="section.color">
            <div class="section-header-left">
              <div class="section-number">{{ (i + 1).toString().padStart(2, '0') }}</div>
              <div class="section-title-group">
                <div class="section-icon-wrap">
                  <i class="bi" [ngClass]="section.icon"></i>
                </div>
                <div>
                  <h2 class="section-title">{{ section.title }}</h2>
                  <p class="section-subtitle">{{ section.subtitle }}</p>
                </div>
              </div>
            </div>
            <div class="section-badge">{{ section.steps.length }} Steps</div>
          </div>

          <!-- Section Description -->
          <div class="section-description" *ngIf="section.description">
            <i class="bi bi-info-circle-fill me-2 text-info"></i>
            {{ section.description }}
          </div>

          <!-- Steps -->
          <div class="steps-container">
            <div *ngFor="let step of section.steps; let j = index" class="step-card" [class.step-has-image]="step.image">

              <!-- Step Number Indicator -->
              <div class="step-indicator" [style.--accent]="section.color">
                <span class="step-num">{{ step.stepNumber }}</span>
                <div class="step-connector" *ngIf="j < section.steps.length - 1"></div>
              </div>

              <!-- Step Content -->
              <div class="step-content">
                <div class="step-header">
                  <h4 class="step-title">{{ step.title }}</h4>
                </div>
                <p class="step-description">{{ step.description }}</p>
                
                <div *ngIf="step.externalLink" class="step-link-action">
                  <a [href]="step.externalLink.url" target="_blank" class="step-url-link">
                    {{ step.externalLink.url }}
                  </a>
                </div>

                <!-- Step Image -->
                <div class="step-image-container" *ngIf="step.image">
                  <div class="image-frame">
                    <div class="image-frame-header">
                      <span class="dot red"></span>
                      <span class="dot yellow"></span>
                      <span class="dot green"></span>
                      <span class="frame-label">{{ step.imageAlt }}</span>
                    </div>
                    <div class="image-frame-body">
                      <img [src]="step.image" [alt]="step.imageAlt" class="step-img" />
                    </div>
                  </div>
                </div>

                <!-- Tips -->
                <div class="tips-box" *ngIf="step.tips && step.tips.length > 0">
                  <div class="tips-header">
                    <i class="bi bi-lightbulb-fill me-2"></i>Pro Tips
                  </div>
                  <ul class="tips-list">
                    <li *ngFor="let tip of step.tips">{{ tip }}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- ===== RUNNING THE APPLICATION SECTION ===== -->
      <div class="sections-container">
        <div class="section-block" id="running">

          <!-- Section Header -->
          <div class="section-header" [style.--accent]="'#0bc5ea'">
            <div class="section-header-left">
              <div class="section-number">0{{ sections.length + 1 }}</div>
              <div class="section-title-group">
                <div class="section-icon-wrap" [style.background]="'#0bc5ea'">
                  <i class="bi bi-play-circle-fill"></i>
                </div>
                <div>
                  <h2 class="section-title">Running the Application</h2>
                  <p class="section-subtitle">Start Tango Simulator locally or with Docker</p>
                </div>
              </div>
            </div>
            <div class="section-badge" [style.background]="'#0bc5ea'">2 Methods</div>
          </div>

          <!-- Section Description -->
          <div class="section-description">
            <i class="bi bi-info-circle-fill me-2 text-info"></i>
            Choose the method that best suits your environment. The normal run is ideal for local development, while Docker provides a consistent, production-ready deployment.
          </div>

          <!-- Sub-part Tabs -->
          <div class="run-tabs">
            <button class="run-tab" [class.active]="activeRunTab === 'normal'" (click)="activeRunTab = 'normal'">
              <i class="bi bi-terminal me-2"></i>Run Normally
            </button>
            <button class="run-tab" [class.active]="activeRunTab === 'docker'" (click)="activeRunTab = 'docker'">
              <i class="bi bi-box me-2"></i>Run with Docker
            </button>
          </div>

          <!-- ===== NORMAL RUN ===== -->
          <div class="run-panel" *ngIf="activeRunTab === 'normal'">
            <div class="steps-container">

              <!-- Step 1 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">1</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Prerequisites</h4></div>
                  <p class="step-description">Ensure the following tools are installed and available on your system PATH before running the project.</p>
                  <div class="prereq-grid">
                    <div class="prereq-item">
                      <i class="bi bi-cup-hot-fill"></i>
                      <span><strong>Java 21</strong> (JDK) — required for the backend</span>
                    </div>
                    <div class="prereq-item">
                      <i class="bi bi-code-slash"></i>
                      <span><strong>Node.js 18+</strong> &amp; npm — required for the frontend</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Step 2 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">2</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Method 1 — Double-click the .bat / .sh File To Build</h4></div>
                  <p class="step-description">
                    The simplest way to build the application (both frontend and backend). Navigate to the project root in File Explorer (Windows) or Finder (macOS/Linux) and double-click the startup script:
                  </p>
                  <div class="run-method-grid">
                    <div class="run-method-card">
                      <div class="run-method-icon"><i class="bi bi-windows"></i></div>
                      <div class="run-method-label">Windows</div>
                      <div class="run-method-file">build.bat</div>
                      <div class="run-method-note">Double-click in File Explorer</div>
                    </div>
                    <div class="run-method-card">
                      <div class="run-method-icon"><i class="bi bi-terminal-fill"></i></div>
                      <div class="run-method-label">Linux / macOS</div>
                      <div class="run-method-file">build.sh</div>
                      <div class="run-method-note">Make executable first: <code>chmod +x build.sh</code></div>
                    </div>
                  </div>
                  <div class="tips-box">
                    <div class="tips-header"><i class="bi bi-lightbulb-fill me-2"></i>What it does</div>
                    <ul class="tips-list">
                      <li>Automatically navigates into the <code>Tango/</code> directory.</li>
                      <li>Runs <code>gradlew clean build</code> to compile and package the combined application.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Step 3 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">3</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Method 2 — Run from IDE (Main Application Class)</h4></div>
                  <p class="step-description">
                    If you have the project open in an IDE (IntelliJ IDEA, Eclipse, VS Code with Java extensions), locate the main application class and run it directly to start the combined service:
                  </p>
                  <div class="run-method-grid">
                    <div class="run-method-card wide">
                      <div class="run-method-icon"><i class="bi bi-braces-asterisk"></i></div>
                      <div class="run-method-label">Main Class Location</div>
                      <div class="run-method-file">Tango/src/main/java/.../TangoApplication.java</div>
                      <div class="run-method-note">Right-click the file → <strong>Run</strong> or click the green ▶ button in your IDE</div>
                    </div>
                  </div>
                  <div class="tips-box">
                    <div class="tips-header"><i class="bi bi-lightbulb-fill me-2"></i>Pro Tips</div>
                    <ul class="tips-list">
                      <li>In <strong>IntelliJ IDEA</strong>: Open the project, find <code>TangoApplication.java</code> and click the green run icon next to the class declaration.</li>
                      <li>In <strong>VS Code</strong>: Install the "Extension Pack for Java" and use the Run button that appears above the <code>main</code> method.</li>
                      <li>Ensure your IDE has Java 21 JDK configured as the project SDK.</li>
                      <li>Everything will be available at <strong>http://localhost:8090</strong>.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Step 4 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">4</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Method 3 — Command Line with Gradle bootRun</h4></div>
                  <p class="step-description">
                    The recommended command-line approach. This single command starts <strong>both the backend and the frontend</strong> simultaneously. Open a terminal, navigate to the <code>Tango/</code> directory and run:
                  </p>
                  <div class="code-block">
                    <div class="code-header">
                      <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
                      <span class="code-lang">Terminal — Tango/ directory</span>
                    </div>
                    <pre class="code-body">
./gradlew bootRun          </pre>
                  </div>
                  <div class="tips-box">
                    <div class="tips-header"><i class="bi bi-lightbulb-fill me-2"></i>Why bootRun?</div>
                    <ul class="tips-list">
                      <li><code>bootRun</code> compiles and starts both applications in one step — no separate build or terminal required for UI.</li>
                      <li>It runs the app directly without generating a WAR file, which is faster for development.</li>
                      <li>Changes to <code>application.properties</code> are picked up automatically on each run.</li>
                      <li>Everything is available at <strong>http://localhost:8090</strong>.</li>
                    </ul>
                  </div>
                </div>
              </div>



              <!-- Step 5 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">5</span>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Verify the Application is Running</h4></div>
                  <p class="step-description">Once the service is up, open your browser and verify the application is accessible:</p>
                  <div class="endpoint-list">
                    <div class="endpoint-row">
                      <span class="endpoint-badge backend">COMBINED PKG</span>
                      <a href="http://localhost:8090" target="_blank" class="endpoint-url">http://localhost:8090</a>
                      <span class="endpoint-note">Tango Simulator UI & Backend</span>
                    </div>
                    <div class="endpoint-row">
                      <span class="endpoint-badge frontend">HEALTH</span>
                      <a href="http://localhost:8090/actuator/health" target="_blank" class="endpoint-url">http://localhost:8090/actuator/health</a>
                      <span class="endpoint-note">Should return <code>&#123;"status":"UP"&#125;</code></span>
                    </div>
                    <div class="endpoint-row">
                      <span class="endpoint-badge db">H2 DB</span>
                      <a href="http://localhost:8090/h2-console" target="_blank" class="endpoint-url">http://localhost:8090/h2-console</a>
                      <span class="endpoint-note">In-memory H2 console (dev mode)</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <!-- ===== DOCKER RUN ===== -->
          <div class="run-panel" *ngIf="activeRunTab === 'docker'">
            <div class="steps-container">

              <!-- Step 1 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">1</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Prerequisites</h4></div>
                  <p class="step-description">Ensure Docker and Docker Compose are installed and the Docker daemon is running.</p>
                  <div class="prereq-grid">
                    <div class="prereq-item">
                      <i class="bi bi-box"></i>
                      <span><strong>Docker Desktop</strong> (or Docker Engine on Linux)</span>
                    </div>
                    <div class="prereq-item">
                      <i class="bi bi-stack"></i>
                      <span><strong>Docker Compose v2+</strong> — bundled with Docker Desktop</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Step 2 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">2</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Build the Backend JAR First</h4></div>
                  <p class="step-description">The backend Dockerfile copies a pre-built JAR from <code>Tango/build/libs/</code>. Build it first before running Docker Compose.</p>
                  <div class="code-block">
                    <div class="code-header">
                      <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
                      <span class="code-lang">Terminal — Tango/ directory</span>
                    </div>
                    <pre class="code-body">.\gradlew.bat clean build    # Windows
./gradlew clean build        # Linux / macOS</pre>
                  </div>
                  <div class="tips-box">
                    <div class="tips-header"><i class="bi bi-lightbulb-fill me-2"></i>What the Backend Dockerfile does</div>
                    <ul class="tips-list">
                      <li>Uses <code>eclipse-temurin:21-jdk-alpine</code> to create a minimal custom JRE via <code>jlink</code>.</li>
                      <li>Copies the built JAR into <code>/opt/bnt-tango-simulator/</code> inside the container.</li>
                      <li>Runs as non-root user <code>bntsoft</code> for security.</li>
                      <li>Exposes port <strong>8090</strong> for the backend API.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Step 3 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">3</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Create the Docker Network</h4></div>
                  <p class="step-description">The compose file uses an external bridge network called <code>bnt-network</code>. Create it once before the first run:</p>
                  <div class="code-block">
                    <div class="code-header">
                      <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
                      <span class="code-lang">Terminal</span>
                    </div>
                    <pre class="code-body">docker network create bnt-network</pre>
                  </div>
                </div>
              </div>

              <!-- Step 4 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">4</span>
                  <div class="step-connector"></div>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Build and Start Docker Containers</h4></div>
                  <p class="step-description">Navigate to <code>docker/compose/</code> and run Docker Compose to build the images and start both services:</p>
                  <div class="code-block">
                    <div class="code-header">
                      <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
                      <span class="code-lang">Terminal — docker/compose/ directory</span>
                    </div>
                    <pre class="code-body"># Build images and start both services
docker compose up --build -d

# View running containers
docker compose ps

# Tail logs from all services
docker compose logs -f

# Stop all services
docker compose down</pre>
                  </div>
                  <div class="tips-box">
                    <div class="tips-header"><i class="bi bi-lightbulb-fill me-2"></i>What happens</div>
                    <ul class="tips-list">
                      <li><strong>Backend container</strong> (<code>bnt-tango-simulator-backend</code>) starts first and performs a health check at <code>/actuator/health</code> every 20s.</li>
                      <li><strong>Frontend container</strong> (<code>bnt-tango-simulator-ui</code>) builds the Angular app with Nginx and only starts after the backend is healthy.</li>
                      <li>The <code>-d</code> flag runs containers in detached (background) mode.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Step 5 -->
              <div class="step-card">
                <div class="step-indicator" [style.--accent]="'#0bc5ea'">
                  <span class="step-num">5</span>
                </div>
                <div class="step-content">
                  <div class="step-header"><h4 class="step-title">Verify Docker Containers are Running</h4></div>
                  <p class="step-description">Once all containers are healthy, access the application using the ports defined in your <code>.env</code>:</p>
                  <div class="endpoint-list">
                    <div class="endpoint-row">
                      <span class="endpoint-badge backend">BACKEND</span>
                      <span class="endpoint-url">http://&lt;host&gt;:&#36;&#123;TANGO_PORT&#125;/actuator/health</span>
                      <span class="endpoint-note">Should return <code>&#123;"status":"UP"&#125;</code></span>
                    </div>
                    <div class="endpoint-row">
                      <span class="endpoint-badge frontend">FRONTEND</span>
                      <span class="endpoint-url">http://&lt;host&gt;:&#36;&#123;TANGO_UI_PORT&#125;</span>
                      <span class="endpoint-note">Tango Simulator UI via Nginx</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      <!-- Footer Note -->
      <div class="guide-footer">
        <i class="bi bi-check-circle-fill me-2"></i>
        You're all set! Follow the steps above to get the most out of the Tango Simulator.
        For any issues, refer to your system administrator.
      </div>

    </div>

  `,
  styles: [`
    /* ===== GLOBAL WRAPPER ===== */
    .guideline-wrapper {
      min-height: 100vh;
      background: #f0f4f8;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }

    /* ===== OVERVIEW STRIP ===== */
    .overview-strip {
      display: flex;
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none; /* Firefox */
      -ms-overflow-style: none;  /* IE and Edge */
      background: #fff;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      position: sticky;
      top: 0;
      z-index: 100;
      width: 100%;
    }
    .overview-strip::-webkit-scrollbar { display: none; } /* Chrome/Safari */
    .overview-card {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
      padding: 0.8rem 0.5rem;
      border-right: 1px solid #f1f5f9;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      flex: 1;
      min-width: 0;
      white-space: nowrap;
    }
    .overview-card::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0; right: 0;
      height: 3px;
      background: var(--accent);
      transform: scaleX(0);
      transition: transform 0.2s ease;
    }
    .overview-card:hover::after,
    .overview-card.active::after { transform: scaleX(1); }
    .overview-card:hover,
    .overview-card.active { background: #f8fafc; }
    .overview-card:last-child { border-right: none; }
    .overview-icon {
      width: 32px; height: 32px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--accent) 15%, transparent);
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem;
      color: var(--accent);
      flex-shrink: 0;
    }
    .overview-info { flex: 0 1 auto; min-width: 0; text-align: center; }
    .overview-title { 
      font-weight: 700; 
      font-size: 0.82rem; 
      color: #1a202c;
      letter-spacing: -0.2px;
    }


    /* ===== SECTIONS CONTAINER ===== */
    .sections-container {
      padding: 2.5rem 2rem;
      max-width: 1100px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 3rem;
    }

    /* ===== SECTION BLOCK ===== */
    .section-block {
      background: #fff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.07);
      border: 1px solid #e2e8f0;
      scroll-margin-top: 80px; /* Accounts for sticky header */
    }

    /* Section Header */
    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.5rem 2rem;
      background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 8%, #fff), color-mix(in srgb, var(--accent) 3%, #fff));
      border-bottom: 2px solid color-mix(in srgb, var(--accent) 20%, transparent);
    }
    .section-header-left {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }
    .section-number {
      font-size: 2.5rem;
      font-weight: 900;
      color: color-mix(in srgb, var(--accent) 20%, transparent);
      line-height: 1;
      font-variant-numeric: tabular-nums;
      letter-spacing: -2px;
    }
    .section-title-group {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .section-icon-wrap {
      width: 48px; height: 48px;
      border-radius: 12px;
      background: var(--accent);
      display: flex; align-items: center; justify-content: center;
      font-size: 1.4rem;
      color: white;
      box-shadow: 0 4px 12px color-mix(in srgb, var(--accent) 40%, transparent);
    }
    .section-title {
      font-size: 1.4rem;
      font-weight: 800;
      color: #1a202c;
      margin: 0;
    }
    .section-subtitle {
      font-size: 0.85rem;
      color: #718096;
      margin: 0.2rem 0 0;
    }
    .section-badge {
      background: var(--accent);
      color: white;
      padding: 0.3rem 0.9rem;
      border-radius: 50px;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    /* Section Description */
    .section-description {
      padding: 1rem 2rem;
      background: #f0f9ff;
      border-bottom: 1px solid #bee3f8;
      color: #2c5282;
      font-size: 0.9rem;
      line-height: 1.6;
    }

    /* ===== STEPS ===== */
    .steps-container {
      padding: 1.5rem 2rem 2rem;
      display: flex;
      flex-direction: column;
      gap: 0;
    }
    .step-card {
      display: flex;
      gap: 1.5rem;
      position: relative;
    }

    /* Step Indicator */
    .step-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
      padding-top: 0.25rem;
    }
    .step-num {
      width: 36px; height: 36px;
      border-radius: 50%;
      background: var(--accent);
      color: white;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800;
      font-size: 0.9rem;
      box-shadow: 0 3px 10px color-mix(in srgb, var(--accent) 40%, transparent);
      flex-shrink: 0;
      z-index: 1;
    }
    .step-connector {
      width: 2px;
      flex: 1;
      min-height: 30px;
      background: linear-gradient(to bottom, var(--accent), color-mix(in srgb, var(--accent) 20%, transparent));
      margin-top: 6px;
    }

    /* Step Content */
    .step-content {
      flex: 1;
      padding-bottom: 2rem;
    }
    .step-card:last-child .step-content { padding-bottom: 0; }
    .step-header { margin-bottom: 0.5rem; }
    .step-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: #2d3748;
      margin: 0;
    }
    .step-description {
      color: #4a5568;
      font-size: 0.9rem;
      line-height: 1.7;
      margin-bottom: 1rem;
    }

    /* Step Image */
    .step-image-container {
      margin: 1rem 0;
    }
    .image-frame {
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .image-frame-header {
      background: #2d3748;
      padding: 0.5rem 1rem;
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }
    .dot {
      width: 12px; height: 12px;
      border-radius: 50%;
    }
    .dot.red { background: #fc5c65; }
    .dot.yellow { background: #fed330; }
    .dot.green { background: #26de81; }
    .frame-label {
      margin-left: 0.5rem;
      color: rgba(255,255,255,0.6);
      font-size: 0.78rem;
      font-family: 'Courier New', monospace;
    }
    .image-frame-body {
      position: relative;
      background: #1a202c;
    }
    .step-img {
      max-width: 100%;
      display: block;
      height: auto;
      margin: 0 auto;
    }

    /* Tips Box */
    .tips-box {
      background: linear-gradient(135deg, #fffbeb, #fef3c7);
      border: 1px solid #fcd34d;
      border-left: 4px solid #f59e0b;
      border-radius: 8px;
      padding: 1rem 1.25rem;
      margin-top: 1rem;
    }
    .tips-header {
      font-weight: 700;
      color: #92400e;
      font-size: 0.85rem;
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .tips-list {
      margin: 0;
      padding-left: 1.25rem;
      color: #78350f;
      font-size: 0.85rem;
      line-height: 1.7;
    }

    /* ===== FOOTER ===== */
    .guide-footer {
      text-align: center;
      padding: 2rem;
      color: #4a5568;
      font-size: 0.9rem;
      background: #fff;
      border-top: 1px solid #e2e8f0;
      margin-top: 1rem;
    }
    .guide-footer i { color: #48bb78; }

    .step-link-action {
      margin-top: 0.5rem;
    }
    .step-url-link {
      color: #3182ce;
      text-decoration: underline;
      font-weight: 600;
      font-family: 'Courier New', monospace;
      font-size: 0.95rem;
    }
    .step-url-link:hover {
      color: #2b6cb0;
    }

    /* ===== RUN TABS ===== */
    .run-tabs {
      display: flex;
      gap: 0;
      border-bottom: 2px solid #e2e8f0;
      background: #f8fafc;
      padding: 0 2rem;
    }
    .run-tab {
      padding: 0.85rem 1.5rem;
      border: none;
      background: transparent;
      font-size: 0.88rem;
      font-weight: 600;
      color: #718096;
      cursor: pointer;
      border-bottom: 3px solid transparent;
      margin-bottom: -2px;
      transition: color 0.2s, border-color 0.2s;
      display: flex;
      align-items: center;
    }
    .run-tab:hover { color: #0bc5ea; }
    .run-tab.active {
      color: #0bc5ea;
      border-bottom-color: #0bc5ea;
    }
    .run-panel {
      padding: 0.5rem 0;
    }

    /* ===== CODE BLOCKS ===== */
    .code-block {
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #2d3748;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      margin: 1rem 0;
    }
    .code-header {
      background: #2d3748;
      padding: 0.5rem 1rem;
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }
    .code-lang {
      margin-left: 0.5rem;
      color: rgba(255,255,255,0.5);
      font-size: 0.78rem;
      font-family: 'Courier New', monospace;
    }
    .code-body {
      margin: 0;
      padding: 1rem 1.25rem;
      background: #1a202c;
      color: #e2e8f0;
      font-family: 'Courier New', monospace;
      font-size: 0.82rem;
      line-height: 1.7;
      overflow-x: auto;
      white-space: pre;
    }
    .code-body code {
      background: rgba(255,255,255,0.1);
      padding: 0.1rem 0.3rem;
      border-radius: 3px;
      font-size: 0.8rem;
    }

    /* ===== PREREQUISITES GRID ===== */
    .prereq-grid {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      margin-top: 0.75rem;
    }
    .prereq-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 1rem;
      background: #f0f9ff;
      border: 1px solid #bee3f8;
      border-radius: 8px;
      font-size: 0.88rem;
      color: #2c5282;
    }
    .prereq-item i {
      font-size: 1.1rem;
      color: #0bc5ea;
      flex-shrink: 0;
    }

    /* ===== ENDPOINT LIST ===== */
    .endpoint-list {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      margin-top: 0.75rem;
    }
    .endpoint-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 1rem;
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      flex-wrap: wrap;
    }
    .endpoint-badge {
      padding: 0.2rem 0.7rem;
      border-radius: 50px;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.5px;
      flex-shrink: 0;
    }
    .endpoint-badge.backend { background: #ebf8ff; color: #2b6cb0; }
    .endpoint-badge.frontend { background: #f0fff4; color: #276749; }
    .endpoint-badge.db { background: #fff5f5; color: #c53030; }
    .endpoint-url {
      font-family: 'Courier New', monospace;
      font-size: 0.85rem;
      color: #3182ce;
      font-weight: 600;
      text-decoration: none;
    }
    a.endpoint-url:hover { text-decoration: underline; }
    .endpoint-note {
      font-size: 0.82rem;
      color: #718096;
      margin-left: auto;
    }
    .endpoint-note code {
      background: #edf2f7;
      padding: 0.1rem 0.35rem;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      color: #2d3748;
    }

    /* inline code within tips */
    .tips-list code {
      background: rgba(0,0,0,0.08);
      padding: 0.1rem 0.35rem;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 0.8rem;
    }
    .step-description code {
      background: #edf2f7;
      padding: 0.1rem 0.35rem;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 0.85rem;
      color: #2d3748;
    }


    /* ===== RUN METHOD CARDS ===== */
    .run-method-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin: 0.75rem 0;
    }
    .run-method-card {
      flex: 1;
      min-width: 180px;
      background: #f0f9ff;
      border: 1px solid #bee3f8;
      border-radius: 12px;
      padding: 1rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .run-method-card.wide {
      flex-basis: 100%;
    }
    .run-method-card:hover {
      box-shadow: 0 4px 16px rgba(11,197,234,0.15);
      transform: translateY(-2px);
    }
    .run-method-icon {
      font-size: 1.5rem;
      color: #0bc5ea;
      margin-bottom: 0.2rem;
    }
    .run-method-label {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #2c5282;
    }
    .run-method-file {
      font-family: 'Courier New', monospace;
      font-size: 0.92rem;
      font-weight: 700;
      color: #1a202c;
      word-break: break-all;
    }
    .run-method-note {
      font-size: 0.8rem;
      color: #4a5568;
      line-height: 1.4;
    }
    .run-method-note code {
      background: rgba(0,0,0,0.08);
      padding: 0.1rem 0.3rem;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 0.78rem;
    }

    /* ===== RESPONSIVE ===== */
    @media (max-width: 768px) {
      .hero-header { flex-direction: column; padding: 2rem 1.5rem; }
      .hero-graphic { display: none; }
      .hero-title { font-size: 2rem; }
      .sections-container { padding: 1.5rem 1rem; }
      .section-header { flex-direction: column; align-items: flex-start; gap: 1rem; padding: 1.25rem; }
      .section-header-left { flex-wrap: wrap; }
      .section-number { font-size: 1.8rem; }
      .steps-container { padding: 1rem 1.25rem; }
      .overview-strip { padding: 0 0.5rem; }
    }
  `]
})
export class TangoGuidelineComponent implements OnInit, AfterViewInit {
  activeSection = '';
  activeRunTab: 'normal' | 'docker' = 'normal';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    this.route.fragment.subscribe(frag => {
      if (frag) {
        this.activeSection = frag;
        // Small delay to ensure view is rendered
        setTimeout(() => this.scrollToSection(frag, false), 100);
      }
    });
  }

  ngAfterViewInit() {
    // Check fragment on direct load
    const fragment = this.route.snapshot.fragment;
    if (fragment) {
      setTimeout(() => this.scrollToSection(fragment, false), 300);
    }
  }

  scrollToSection(sectionId: string, updateUrl = true) {
    this.activeSection = sectionId;
    const element = document.getElementById(sectionId);
    if (element) {
      // Use native scrollIntoView with CSS scroll-margin-top for perfect alignment
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (updateUrl) {
        this.router.navigate([], {
          fragment: sectionId,
          replaceUrl: true
        });
      }
    }
  }

  sections: GuidelineSection[] = [
    {
      id: 'dashboard',
      icon: 'bi-speedometer2',
      title: 'Dashboard',
      subtitle: 'Real-time transaction monitoring',
      color: '#4299e1',
      description: '',
      steps: [
        {
          stepNumber: 1,
          title: 'View Incoming Requests & Responses',
          description: 'When a transaction is received, the Dashboard automatically displays the request details on the left panel and the simulator\'s generated response on the right panel. You can see the MTI (Message Type Indicator), all Data Elements (DE), and the raw byte arrays for both the request and response.',
          image: 'assets/guidelines/Dashboard/Dashboard-Request-Response.jpg',
          imageAlt: 'Dashboard — Request & Response View',
          tips: [
            'The left panel shows the incoming request from the client application.',
            'The right panel shows the response the simulator sends back.',
            'Byte arrays are shown for low-level debugging of the ISO 8583 message.'
          ]
        },
        {
          stepNumber: 2,
          title: 'Set Response Timeout',
          description: 'Use the Response Timeout field on the Dashboard to simulate network latency or delayed processing. Enter a value in milliseconds to make the simulator wait before sending a response. This is useful for testing how your client application handles slow responses.',
          image: 'assets/guidelines/Dashboard/Timeout.jpg',
          imageAlt: 'Dashboard — Response Timeout',
          tips: [
            'A timeout of 0 means the response is sent immediately.',
            'Use timeouts to test client-side timeout handling logic.',
            'Remember to reset the timeout after your test.'
          ]
        },
        {
          stepNumber: 3,
          title: 'Monitor Connection Details',
          description: 'The Dashboard also shows the active connection information including the Port and IP address the simulator is listening on. Ensure your client application is configured to connect to the same host and port shown here.',
          tips: [
            'The port and IP are configured in the simulator\'s backend settings.',
            'If no connection is shown, ensure the simulator service is running.'
          ]
        }
      ]
    },
    {
      id: 'customizeapi',
      icon: 'bi-gear',
      title: 'Customize API',
      subtitle: 'Configure transaction response rules',
      color: '#9f7aea',
      description: 'The Customize API section lets you define exactly how the simulator should respond to specific ISO 8583 transaction types. You can select an MTI, choose an API, and configure the response Data Elements that will be returned to the client.',
      steps: [
        {
          stepNumber: 1,
          title: 'Select MTI and Browse the API Catalog',
          description: 'Start by selecting the MTI (Message Type Indicator) from the dropdown — for example, 0200 for a financial request. The API Catalog will then display all available APIs associated with that MTI. Click on an API entry to load its current configuration.',
          image: 'assets/guidelines/Customized/MTI-API-Catalog.jpg',
          imageAlt: 'Customize API — MTI & API Catalog',
          tips: [
            'MTI 0200 is typically used for purchase/authorization requests.',
            'MTI 0400 is used for reversal transactions.',
            'The catalog shows all pre-configured API entries for the selected MTI.'
          ]
        },
        {
          stepNumber: 2,
          title: 'Add or Update a Configuration Entry',
          description: 'To add a new configuration, click the "Add" button. To modify an existing one, select it from the catalog and click "Update". The form will populate with the current values for the selected API entry, allowing you to edit the response Data Elements.',
          image: 'assets/guidelines/Customized/Add-Update-button.jpg',
          imageAlt: 'Customize API — Add & Update Buttons',
          tips: [
            'Use "Add" to create a brand new response rule for a specific transaction.',
            'Use "Update" to modify an existing rule without losing other configurations.',
            'Each API entry can have unique DE values for fine-grained control.'
          ]
        },
        {
          stepNumber: 3,
          title: 'Configure Response Data Elements',
          description: 'After selecting or creating an entry, configure the response Data Elements (DE) values. Each DE field corresponds to an ISO 8583 data element that will be included in the response sent back to the client. Fill in the appropriate values based on the transaction scenario you want to simulate.',
          tips: [
            'DE 39 (Response Code) is the most important field — "00" means approved.',
            'Use "05" for a declined transaction response.',
            'Refer to the DE section for a full list of supported data elements.'
          ]
        },
        {
          stepNumber: 4,
          title: 'Save the Configuration',
          description: 'Once you have configured all the required Data Elements, click the "Save" button to persist the configuration. The simulator will now use this configuration when it receives a matching transaction request.',
          image: 'assets/guidelines/Customized/MTI-API-Save.jpg',
          imageAlt: 'Customize API — Save Configuration',
          tips: [
            'Saved configurations are immediately active — no restart required.',
            'You can save multiple configurations for different MTIs and scenarios.',
            'Always verify your saved configuration by sending a test transaction.'
          ]
        },
        {
          stepNumber: 5,
          title: 'Verify with Save/Update Confirmation',
          description: 'After saving or updating, a confirmation indicator will appear to let you know the operation was successful. The catalog list will refresh to reflect the latest saved state.',
          image: 'assets/guidelines/Customized/Save-Update-button.jpg',
          imageAlt: 'Customize API — Save & Update Confirmation',
          tips: [
            'If no confirmation appears, check for validation errors in the form.',
            'The catalog refreshes automatically after a successful save or update.'
          ]
        }
      ]
    },
    {
      id: 'history',
      icon: 'bi-clock-history',
      title: 'History',
      subtitle: 'Transaction logs and audit trail',
      color: '#48bb78',
      description: 'The History page maintains a complete log of all transactions that have been processed by the Tango Simulator. Use this page to review past activity, debug issues, and analyze request/response pairs.',
      steps: [
        {
          stepNumber: 1,
          title: 'Browse Transaction Logs',
          description: 'The History page displays a chronological list of all processed transactions. Each entry shows the transaction timestamp, MTI, and a summary of key data elements. Click on any entry to expand and view the full request and response details.',
          tips: [
            'Transactions are listed with the most recent at the top.',
            'Each row shows the MTI, timestamp, and key identifiers.',
            'Click a row to expand and see the full request/response payload.'
          ]
        },
        {
          stepNumber: 2,
          title: 'Search and Filter Logs',
          description: 'Use the search and filter controls at the top of the History page to narrow down the transaction list. You can filter by MTI, date range, or specific Data Element values to quickly find the transaction you are looking for.',
          tips: [
            'Filter by MTI to see only a specific transaction type.',
            'Use date range filters to narrow down to a specific test session.',
            'Search by card number (DE 2) or terminal ID (DE 41) to find specific transactions.'
          ]
        },
        {
          stepNumber: 3,
          title: 'Analyze Request/Response Pairs',
          description: 'For each transaction in the history, you can view the complete request and response side by side. This is invaluable for debugging — you can verify that the simulator responded correctly based on your Customize API configurations.',
          tips: [
            'Compare the request DE values with the response DE values.',
            'Check DE 39 in the response to confirm the response code.',
            'Use this view to verify that your Customize API rules are working correctly.'
          ]
        }
      ]
    },
    {
      id: 'de',
      icon: 'bi-list-columns',
      title: 'Data Elements',
      subtitle: 'ISO 8583 data element definitions',
      color: '#ed8936',
      description: 'The DE (Data Elements) page provides a reference and management interface for all ISO 8583 Data Elements supported by the Tango Simulator. Here you can view, understand, and configure the format and attributes of each data element.',
      steps: [
        {
          stepNumber: 1,
          title: 'View the Data Elements List',
          description: 'The DE page displays a comprehensive list of all ISO 8583 Data Elements. Each entry shows the DE number, name, format type (e.g., LLVAR, LLLVAR, fixed), length, and description. This serves as a quick reference when configuring your Customize API responses.',
          image: 'assets/guidelines/DataElements/DataElements.jpg',
          imageAlt: 'Data Elements — Full List View',
          tips: [
            'DE numbers range from 1 to 128 in the ISO 8583 standard.',
            'LLVAR means the field has a 2-digit variable length prefix.',
            'LLLVAR means the field has a 3-digit variable length prefix.',
            'Fixed-length fields always occupy the exact number of bytes specified.'
          ]
        }
      ]
    },
    {
      id: 'h2-console',
      icon: 'bi-database-fill-gear',
      title: 'H2 Database',
      subtitle: 'Manage internal data directly',
      color: '#e53e3e',
      description: '',
      steps: [
        {
          stepNumber: 1,
          title: 'Access the H2 Console',
          description: 'Click the button below to open the H2 Console in a new tab. Ensure the simulator backend is running before attempting to connect.',
          externalLink: {
            label: 'http://localhost:8090/h2-console',
            url: 'http://localhost:8090/h2-console'
          },
          tips: [
            'Use the JDBC URL and credentials defined in your application properties.',
            'Direct database modifications should be done with caution.',
            'Default port for the H2 console in this environment is 8090.'
          ]
        }
      ]
    }
  ];
}
