/**
 * Onboarding Email Templates
 * 
 * Production-ready email templates for user onboarding sequences
 */

export const onboardingEmailTemplates = {
  welcome: {
    subject: '🎉 Welcome to [Platform Name]!',
    template: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to [Platform Name]</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
          .button:hover { background: #2563eb; }
          .feature { display: flex; align-items: center; margin: 20px 0; }
          .feature-icon { font-size: 24px; margin-right: 15px; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to [Platform Name]!</h1>
            <p>Hi {{name}}, we're thrilled to have you on board.</p>
          </div>
          <div class="content">
            <p>Thank you for joining [Platform Name]! You're now part of a community of thousands of users who are building amazing things.</p>
            
            <h2>🚀 What's Next?</h2>
            <p>Here are some quick steps to get you started:</p>
            
            <div class="feature">
              <span class="feature-icon">👤</span>
              <div>
                <strong>Complete Your Profile</strong>
                <p>Add your profile picture and bio to personalize your experience.</p>
              </div>
            </div>
            
            <div class="feature">
              <span class="feature-icon">📊</span>
              <div>
                <strong>Explore Your Dashboard</strong>
                <p>Take a tour of your workspace and discover key features.</p>
              </div>
            </div>
            
            <div class="feature">
              <span class="feature-icon">🔗</span>
              <div>
                <strong>Connect Your First Integration</strong>
                <p>Connect your favorite tools to unlock powerful automation.</p>
              </div>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{dashboard_url}}" class="button">Get Started Now</a>
            </div>
            
            <h2>💡 Pro Tips</h2>
            <ul>
              <li>Check out our <a href="{{help_center_url}}">Help Center</a> for detailed guides</li>
              <li>Join our <a href="{{community_url}}">community forum</a> to connect with other users</li>
              <li>Follow us on <a href="{{twitter_url}}">Twitter</a> for updates and tips</li>
            </ul>
            
            <p>If you have any questions, don't hesitate to reach out to our support team. We're here to help!</p>
            
            <p>Happy building!<br>The [Platform Name] Team</p>
          </div>
          <div class="footer">
            <p>This email was sent to {{email}} because you signed up for [Platform Name].</p>
            <p><a href="{{unsubscribe_url}}">Unsubscribe</a> | <a href="{{privacy_url}}">Privacy Policy</a></p>
          </div>
        </div>
      </body>
      </html>
    `
  },

  gettingStarted: {
    subject: '📚 Let\'s Get You Started - Quick Setup Guide',
    template: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Getting Started Guide</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8fafc; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; border: 1px solid #e2e8f0; }
          .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .step { background: #f7fafc; padding: 20px; margin: 15px 0; border-radius: 6px; border-left: 4px solid #3b82f6; }
          .step-number { background: #3b82f6; color: white; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: bold; margin-right: 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 5px; }
          .button:hover { background: #2563eb; }
          .button.secondary { background: #6b7280; }
          .button.secondary:hover { background: #4b5563; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📚 Let's Get You Started</h1>
            <p>Hi {{name}}, here's your quick setup guide to get the most out of [Platform Name].</p>
          </div>
          <div class="content">
            <h2>🎯 Your 5-Minute Setup</h2>
            <p>Follow these simple steps to set up your workspace:</p>
            
            <div class="step">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <span class="step-number">1</span>
                <strong>Complete Your Profile</strong>
              </div>
              <p>Add your profile picture, bio, and contact information to personalize your experience.</p>
              <a href="{{profile_url}}" class="button">Update Profile</a>
            </div>
            
            <div class="step">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <span class="step-number">2</span>
                <strong>Explore Your Dashboard</strong>
              </div>
              <p>Take a quick tour of your main workspace and discover key features.</p>
              <a href="{{dashboard_url}}" class="button">View Dashboard</a>
            </div>
            
            <div class="step">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <span class="step-number">3</span>
                <strong>Set Up Your First Project</strong>
              </div>
              <p>Create your first project to start organizing your work and collaborating with your team.</p>
              <a href="{{projects_url}}" class="button">Create Project</a>
            </div>
            
            <div class="step">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <span class="step-number">4</span>
                <strong>Invite Your Team</strong>
              </div>
              <p>Bring your team members on board to start collaborating effectively.</p>
              <a href="{{team_url}}" class="button">Invite Team</a>
            </div>
            
            <div class="step">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <span class="step-number">5</span>
                <strong>Connect Integrations</strong>
              </div>
              <p>Connect your favorite tools to unlock powerful automation and streamline your workflow.</p>
              <a href="{{integrations_url}}" class="button">Browse Integrations</a>
            </div>
            
            <h2>🎓 Learn More</h2>
            <p>Ready to dive deeper? Check out these resources:</p>
            <ul>
              <li><a href="{{tutorials_url}}">Video Tutorials</a> - Watch step-by-step guides</li>
              <li><a href="{{webinars_url}}">Live Webinars</a> - Join our weekly training sessions</li>
              <li><a href="{{docs_url}}">Documentation</a> - Comprehensive guides and API docs</li>
              <li><a href="{{community_url}}">Community Forum</a> - Connect with other users</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{dashboard_url}}" class="button">Continue Setup</a>
              <a href="{{help_url}}" class="button secondary">Get Help</a>
            </div>
            
            <p>Need assistance? Our support team is here to help at <a href="mailto:support@platform.com">support@platform.com</a>.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },

  featureSpotlight: {
    subject: '✨ Discover This Week\'s Featured Feature',
    template: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Feature Spotlight</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .feature-box { background: #f8fafc; padding: 25px; margin: 20px 0; border-radius: 8px; border: 1px solid #e2e8f0; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 15px 0; }
          .button:hover { background: #2563eb; }
          .benefits { background: #f0f9ff; padding: 20px; border-radius: 6px; margin: 20px 0; }
          .benefit { display: flex; align-items: center; margin: 10px 0; }
          .benefit-icon { font-size: 20px; margin-right: 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✨ Feature Spotlight</h1>
            <p>Hi {{name}}, discover this week's featured feature that can boost your productivity!</p>
          </div>
          <div class="content">
            <div class="feature-box">
              <h2>🚀 {{feature_name}}</h2>
              <p>{{feature_description}}</p>
              
              <div class="benefits">
                <h3>Why you'll love it:</h3>
                <div class="benefit">
                  <span class="benefit-icon">⚡</span>
                  <span>{{benefit_1}}</span>
                </div>
                <div class="benefit">
                  <span class="benefit-icon">🎯</span>
                  <span>{{benefit_2}}</span>
                </div>
                <div class="benefit">
                  <span class="benefit-icon">🔧</span>
                  <span>{{benefit_3}}</span>
                </div>
              </div>
              
              <div style="text-align: center;">
                <a href="{{feature_url}}" class="button">Try {{feature_name}} Now</a>
              </div>
            </div>
            
            <h2>📚 How to Get Started</h2>
            <ol>
              <li><strong>Access the Feature:</strong> Navigate to {{feature_location}} in your dashboard</li>
              <li><strong>Follow the Setup:</strong> Use our guided setup wizard to configure it</li>
              <li><strong>Test It Out:</strong> Try the feature with a sample project or task</li>
              <li><strong>Go Live:</strong> Start using it with your real work and see the benefits</li>
            </ol>
            
            <h2>💡 Pro Tips</h2>
            <ul>
              <li>{{tip_1}}</li>
              <li>{{tip_2}}</li>
              <li>{{tip_3}}</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{feature_url}}" class="button">Explore {{feature_name}}</a>
            </div>
            
            <p>Questions about this feature? Check out our <a href="{{help_url}}">help documentation</a> or reach out to support.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },

  completion: {
    subject: '🎉 Congratulations! You\'re All Set Up',
    template: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Setup Complete</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 40px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .celebration { text-align: center; margin: 30px 0; }
          .achievement { background: #f0f9ff; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #3b82f6; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 5px; }
          .button:hover { background: #2563eb; }
          .button.secondary { background: #6b7280; }
          .button.secondary:hover { background: #4b5563; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Congratulations!</h1>
            <p>Hi {{name}}, you've successfully completed your setup!</p>
          </div>
          <div class="content">
            <div class="celebration">
              <h2>You're All Set Up and Ready to Go!</h2>
              <p>You've completed all the essential setup steps and are now ready to make the most of [Platform Name].</p>
            </div>
            
            <h2>✅ What You've Accomplished</h2>
            <div class="achievement">
              <strong>✓ Profile Setup Complete</strong>
              <p>Your profile is fully configured and personalized.</p>
            </div>
            <div class="achievement">
              <strong>✓ Dashboard Explored</strong>
              <p>You've familiarized yourself with the key features and navigation.</p>
            </div>
            <div class="achievement">
              <strong>✓ First Project Created</strong>
              <p>You've set up your first project and are ready to start working.</p>
            </div>
            <div class="achievement">
              <strong>✓ Team Invited</strong>
              <p>Your team members have been invited and can start collaborating.</p>
            </div>
            
            <h2>🚀 What's Next?</h2>
            <p>Now that you're set up, here are some ways to continue your journey:</p>
            <ul>
              <li><strong>Explore Advanced Features:</strong> Dive deeper into powerful tools and automation</li>
              <li><strong>Join the Community:</strong> Connect with other users and share experiences</li>
              <li><strong>Attend Webinars:</strong> Join our weekly training sessions</li>
              <li><strong>Read the Blog:</strong> Stay updated with tips, tricks, and best practices</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{dashboard_url}}" class="button">Start Working</a>
              <a href="{{community_url}}" class="button secondary">Join Community</a>
            </div>
            
            <h2>💬 We're Here to Help</h2>
            <p>As you continue your journey with [Platform Name], remember that our support team is always here to help:</p>
            <ul>
              <li><strong>Help Center:</strong> <a href="{{help_url}}">Comprehensive guides and FAQs</a></li>
              <li><strong>Live Chat:</strong> Available 24/7 for immediate assistance</li>
              <li><strong>Email Support:</strong> <a href="mailto:support@platform.com">support@platform.com</a></li>
              <li><strong>Community Forum:</strong> <a href="{{community_url}}">Connect with other users</a></li>
            </ul>
            
            <p>Thank you for choosing [Platform Name]. We're excited to see what you'll build!</p>
            
            <p>Happy building!<br>The [Platform Name] Team</p>
          </div>
        </div>
      </body>
      </html>
    `
  }
};

export const getEmailTemplate = (templateName: keyof typeof onboardingEmailTemplates) => {
  return onboardingEmailTemplates[templateName];
};

export const replaceTemplateVariables = (template: string, variables: Record<string, string>) => {
  let processedTemplate = template;
  
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processedTemplate = processedTemplate.replace(regex, value);
  });
  
  return processedTemplate;
};
