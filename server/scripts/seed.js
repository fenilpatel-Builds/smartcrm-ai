import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB, closeDB } from '../config/db.js';
import { Organization } from '../models/Organization.js';
import { User } from '../models/User.js';
import { Customer } from '../models/Customer.js';
import { Lead } from '../models/Lead.js';
import { Company } from '../models/Company.js';
import { Contact } from '../models/Contact.js';
import { Deal } from '../models/Deal.js';
import { Pipeline } from '../models/Pipeline.js';
import { CalendarEvent } from '../models/CalendarEvent.js';
import { SupportTicket } from '../models/SupportTicket.js';
import { Document } from '../models/Document.js';
import { AutomationRule } from '../models/AutomationRule.js';
import { AutomationExecution } from '../models/AutomationExecution.js';
import { SubscriptionPlan } from '../models/SubscriptionPlan.js';
import { Subscription } from '../models/Subscription.js';
import { Payment } from '../models/Payment.js';
import { Invoice } from '../models/Invoice.js';
import { InteractionLog } from '../models/InteractionLog.js';
import { Task } from '../models/Task.js';
import { AIInsight } from '../models/AIInsight.js';
import { Notification } from '../models/Notification.js';
import { EmailLog } from '../models/EmailLog.js';

dotenv.config();

export const seedDatabase = async () => {
  try {
    console.log('[Seed] Connecting to database...');
    await connectDB();

    console.log('[Seed] Purging existing database collections for fresh seed...');
    await Promise.all([
      Organization.deleteMany({}),
      User.deleteMany({}),
      Customer.deleteMany({}),
      Lead.deleteMany({}),
      Company.deleteMany({}),
      Contact.deleteMany({}),
      Deal.deleteMany({}),
      Pipeline.deleteMany({}),
      CalendarEvent.deleteMany({}),
      SupportTicket.deleteMany({}),
      Document.deleteMany({}),
      AutomationRule.deleteMany({}),
      AutomationExecution.deleteMany({}),
      SubscriptionPlan.deleteMany({}),
      Subscription.deleteMany({}),
      Payment.deleteMany({}),
      Invoice.deleteMany({}),
      InteractionLog.deleteMany({}),
      Task.deleteMany({}),
      AIInsight.deleteMany({}),
      Notification.deleteMany({}),
      EmailLog.deleteMany({}),
    ]);

    console.log('[Seed] Creating Demo Organization...');
    const organization = await Organization.create({
      name: 'Acme SaaS Innovations',
      slug: 'acme-saas',
      email: 'contact@acmesaas.io',
      phone: '+1 (555) 234-5678',
      address: {
        street: '100 Tech Horizon Blvd, Suite 400',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94105',
      },
      currency: 'USD',
      timezone: 'America/Los_Angeles',
      settings: {
        taxRate: 8.5,
        taxId: 'US-94105-TAX',
        invoicePrefix: 'ACME',
        renewalNoticeDays: 7,
        overdueNoticeDays: 3,
        enableAutoRenewals: true,
      },
    });

    console.log('[Seed] Creating Users across all 4 roles...');
    const defaultPassword = 'Password123!';
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(defaultPassword, salt);

    const superAdmin = await User.create({
      name: 'Sophia Vance (Super Admin)',
      email: 'admin@smartcrm.io',
      passwordHash,
      role: 'super_admin',
      organizationId: organization._id,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    });

    const owner = await User.create({
      name: 'David Miller (Org Owner)',
      email: 'owner@acmesaas.io',
      passwordHash,
      role: 'owner',
      organizationId: organization._id,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    });

    const manager = await User.create({
      name: 'Elena Rostova (Sales Manager)',
      email: 'manager@acmesaas.io',
      passwordHash,
      role: 'manager',
      organizationId: organization._id,
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    });

    const employee = await User.create({
      name: 'Marcus Chen (Success Rep)',
      email: 'employee@acmesaas.io',
      passwordHash,
      role: 'employee',
      organizationId: organization._id,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    });

    console.log('[Seed] Creating Subscription Plans...');
    const plans = await SubscriptionPlan.create([
      {
        organizationId: organization._id,
        name: 'Starter Cloud',
        description: 'Ideal for early-stage teams wanting automated CRM and contacts pipeline.',
        pricing: {
          monthly: 49,
          quarterly: 135,
          semiAnnual: 260,
          annual: 490,
        },
        features: ['Up to 1,000 Contacts', 'Basic Sales Pipeline', 'Email Support', '1 Team Seat'],
        trialDays: 14,
        isActive: true,
      },
      {
        organizationId: organization._id,
        name: 'Professional Growth',
        description: 'Complete operational CRM with subscription tracking and AI retention alerts.',
        pricing: {
          monthly: 149,
          quarterly: 420,
          semiAnnual: 810,
          annual: 1490,
        },
        features: ['Up to 10,000 Contacts', 'AI Churn Radar', 'Automated Invoicing', '5 Team Seats', 'Priority Support'],
        trialDays: 0,
        isActive: true,
      },
      {
        organizationId: organization._id,
        name: 'Enterprise Scale',
        description: 'Designed for scaling SaaS companies requiring custom workflows, multi-seat governance, and dedicated account success.',
        pricing: {
          monthly: 399,
          quarterly: 1100,
          semiAnnual: 2150,
          annual: 3990,
        },
        features: ['Unlimited Contacts', 'Advanced AI Upsell & Churn', 'Custom Invoicing & Gateways', 'Unlimited Seats', 'Dedicated Success Manager', 'SLA 99.9%'],
        trialDays: 0,
        isActive: true,
      },
    ]);

    const starterPlan = plans[0];
    const proPlan = plans[1];
    const entPlan = plans[2];

    console.log('[Seed] Creating 22 Sample Customers...');
    const customerRawData = [
      { name: 'Alice Cooper', email: 'alice@nexusmedia.com', phone: '+1 415-890-1201', company: 'Nexus Media Inc.', source: 'website', status: 'customer' },
      { name: 'Robert Chen', email: 'robert@vertexhealth.org', phone: '+1 415-890-1202', company: 'Vertex Health Systems', source: 'referral', status: 'customer' },
      { name: 'Samantha Diaz', email: 'sam@cloudscale.tech', phone: '+1 415-890-1203', company: 'CloudScale Technologies', source: 'inbound', status: 'customer' },
      { name: 'Benjamin Lee', email: 'ben@stratafin.com', phone: '+1 415-890-1204', company: 'Strata Financial Group', source: 'advertising', status: 'customer' },
      { name: 'Karen Wright', email: 'karen@omnilogistics.com', phone: '+1 415-890-1205', company: 'Omni Logistics Global', source: 'partner', status: 'customer' },
      { name: 'Michael Scott', email: 'michael@dunderai.net', phone: '+1 415-890-1206', company: 'Dunder AI Labs', source: 'website', status: 'customer' },
      { name: 'Rachel Green', email: 'rachel@bloomretail.com', phone: '+1 415-890-1207', company: 'Bloom Retail Analytics', source: 'cold_outreach', status: 'customer' },
      { name: 'Harvey Specter', email: 'harvey@pearsonpartners.com', phone: '+1 415-890-1208', company: 'Pearson Legal Partners', source: 'referral', status: 'customer' },
      { name: 'Diana Prince', email: 'diana@themysciradesign.io', phone: '+1 415-890-1209', company: 'Themyscira Design Studios', source: 'website', status: 'customer' },
      { name: 'Thomas Wayne', email: 'thomas@waynesolutions.com', phone: '+1 415-890-1210', company: 'Wayne Solutions Enterprise', source: 'inbound', status: 'customer' },
      { name: 'Jessica Pearson', email: 'jessica@specterholdings.com', phone: '+1 415-890-1211', company: 'Specter Holdings LLC', source: 'referral', status: 'customer' },
      { name: 'Lucas Scott', email: 'lucas@treehillmedia.com', phone: '+1 415-890-1212', company: 'Tree Hill Media', source: 'advertising', status: 'customer' },
      { name: 'Clara Oswald', email: 'clara@tardisconsulting.co', phone: '+1 415-890-1213', company: 'Tardis Consulting Co', source: 'website', status: 'customer' },
      { name: 'Oliver Queen', email: 'oliver@starlinggreen.org', phone: '+1 415-890-1214', company: 'Starling Green Energy', source: 'partner', status: 'customer' },
      { name: 'Barry Allen', email: 'barry@centralcitylogistics.com', phone: '+1 415-890-1215', company: 'Central City Logistics', source: 'inbound', status: 'customer' },
      { name: 'Kara Danvers', email: 'kara@catcomedia.com', phone: '+1 415-890-1216', company: 'Catco Media Global', source: 'website', status: 'customer' },
      { name: 'Bruce Banner', email: 'bruce@gammaresearch.edu', phone: '+1 415-890-1217', company: 'Gamma Research Institute', source: 'referral', status: 'customer' },
      { name: 'Natasha Roman', email: 'natasha@redshieldsecurity.com', phone: '+1 415-890-1218', company: 'Red Shield Cybersecurity', source: 'cold_outreach', status: 'customer' },
      { name: 'Tony Stark', email: 'tony@arcindustries.tech', phone: '+1 415-890-1219', company: 'Arc Industries AI', source: 'inbound', status: 'customer' },
      { name: 'Peter Parker', email: 'peter@webslingmedia.com', phone: '+1 415-890-1220', company: 'WebSling Photo Agency', source: 'website', status: 'inactive' },
      { name: 'Arthur Curry', email: 'arthur@atlanticoceanic.org', phone: '+1 415-890-1221', company: 'Atlantic Marine Logistics', source: 'referral', status: 'churned' },
      { name: 'Victor Stone', email: 'victor@cybergencollective.io', phone: '+1 415-890-1222', company: 'CyberGen Collective', source: 'website', status: 'churned' },
    ];

    const customers = [];
    const teamUserIds = [owner._id, manager._id, employee._id];

    for (let i = 0; i < customerRawData.length; i++) {
      const c = customerRawData[i];
      const assignedUser = teamUserIds[i % teamUserIds.length];
      // Distribute across last 60 days: 12 customers in current 30d, 10 in prior 30-60d for healthy +20% SaaS growth
      const createdDaysAgo = i < 12 ? (2 + i * 2.2) : (32 + (i - 12) * 2.5);
      const createdAt = new Date(Date.now() - createdDaysAgo * 24 * 60 * 60 * 1000);

      const customer = await Customer.create({
        organizationId: organization._id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        company: c.company,
        address: {
          street: `${100 + i} Market Street`,
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
          zipCode: '94105',
        },
        source: c.source,
        lifecycleStatus: c.status,
        assignedTo: assignedUser,
        tags: ['enterprise', 'high-value'],
        notes: `Customer account managed by team. Joined via ${c.source}.`,
        createdAt,
      });

      customers.push(customer);
    }

    console.log('[Seed] Assigning Subscriptions, Payments & Invoices to Customers...');
    const now = new Date();

    for (let i = 0; i < customers.length; i++) {
      const cust = customers[i];
      if (cust.lifecycleStatus === 'churned') {
        // Cancelled subscription
        const sub = await Subscription.create({
          organizationId: organization._id,
          customerId: cust._id,
          planId: starterPlan._id,
          billingFrequency: 'monthly',
          amount: starterPlan.pricing.monthly,
          startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          currentPeriodStart: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          currentPeriodEnd: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          nextRenewalDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          status: 'cancelled',
          cancelledAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
          cancelReason: 'Customer shifted focus to internal proprietary tool.',
        });

        // AI Insight: Churned
        await AIInsight.create({
          organizationId: organization._id,
          customerId: cust._id,
          insightType: 'churn_analysis',
          riskLevel: 'High',
          riskScore: 95,
          riskFactors: ['Subscription cancelled', 'No interactions in over 60 days'],
          recommendations: ['Schedule a win-back exit interview', 'Send discounted win-back campaign in 60 days'],
          explanation: 'Account has cancelled subscription. Immediate re-engagement campaign recommended.',
          generatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        });
        continue;
      }

      // Active Customers
      let assignedPlan = starterPlan;
      let frequency = 'monthly';
      if (i % 3 === 0) {
        assignedPlan = entPlan;
        frequency = 'annual';
      } else if (i % 2 === 0) {
        assignedPlan = proPlan;
        frequency = 'monthly';
      }

      const amount = frequency === 'annual' ? assignedPlan.pricing.annual : assignedPlan.pricing.monthly;
      const renewalDays = (i % 25) + 3; // spread out renewal dates over next 28 days
      const renewalDate = new Date(Date.now() + renewalDays * 24 * 60 * 60 * 1000);

      const sub = await Subscription.create({
        organizationId: organization._id,
        customerId: cust._id,
        planId: assignedPlan._id,
        billingFrequency: frequency,
        amount,
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        currentPeriodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        currentPeriodEnd: renewalDate,
        nextRenewalDate: renewalDate,
        status: i === 4 ? 'past_due' : 'active',
        paymentStatus: i === 4 ? 'failed' : 'paid',
      });

      // Invoices & Payments
      const invoiceNum = `ACME-2026-${String(i + 1).padStart(4, '0')}`;
      const isOverdue = i === 4 || i === 7;

      const invoice = await Invoice.create({
        organizationId: organization._id,
        invoiceNumber: invoiceNum,
        customerId: cust._id,
        subscriptionId: sub._id,
        items: [
          {
            description: `${assignedPlan.name} Subscription (${frequency})`,
            quantity: 1,
            unitPrice: amount,
            total: amount,
          },
        ],
        subtotal: amount,
        tax: Math.round(amount * 0.085 * 100) / 100,
        total: Math.round(amount * 1.085 * 100) / 100,
        amountPaid: isOverdue ? 0 : Math.round(amount * 1.085 * 100) / 100,
        balanceDue: isOverdue ? Math.round(amount * 1.085 * 100) / 100 : 0,
        issueDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        dueDate: isOverdue ? new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        status: isOverdue ? 'overdue' : 'paid',
      });

      if (!isOverdue) {
        await Payment.create({
          organizationId: organization._id,
          customerId: cust._id,
          subscriptionId: sub._id,
          invoiceId: invoice._id,
          amount: invoice.total,
          currency: 'USD',
          paymentMethod: ['credit_card', 'razorpay', 'bank_transfer', 'stripe'][i % 4],
          transactionReference: `TXN-ACME-${Date.now()}-${i}`,
          status: 'paid',
          paidAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        });
      }

      // Add historical payments for revenue trend chart (months prior)
      for (let m = 1; m <= 5; m++) {
        const pastDate = new Date();
        pastDate.setMonth(pastDate.getMonth() - m);
        pastDate.setDate(15);

        await Payment.create({
          organizationId: organization._id,
          customerId: cust._id,
          subscriptionId: sub._id,
          amount: Math.round(amount * (0.8 + Math.random() * 0.4)),
          currency: 'USD',
          paymentMethod: ['credit_card', 'razorpay', 'bank_transfer', 'stripe'][(m + i) % 4],
          transactionReference: `TXN-HIST-${m}-${i}`,
          status: 'paid',
          paidAt: pastDate,
        });
      }

      // Interactions
      await InteractionLog.create({
        organizationId: organization._id,
        customerId: cust._id,
        userId: cust.assignedTo,
        interactionType: i % 2 === 0 ? 'call' : 'email',
        subject: i % 2 === 0 ? 'Quarterly Strategy Review' : 'Feature Update Follow-up',
        description: `Discussed customer satisfaction, workflow throughput, and future expansion priorities.`,
        interactionDate: new Date(Date.now() - (i * 2 + 1) * 24 * 60 * 60 * 1000),
      });

      // Tasks
      if (i < 8) {
        await Task.create({
          organizationId: organization._id,
          customerId: cust._id,
          assignedTo: cust.assignedTo,
          createdBy: owner._id,
          title: isOverdue ? `Follow up on overdue invoice #${invoice.invoiceNumber}` : `Prepare quarterly renewal deck`,
          description: isOverdue ? 'Reach out to accounting contact to resolve payment failure.' : 'Send personalized feature utilization review.',
          priority: isOverdue ? 'urgent' : i % 2 === 0 ? 'high' : 'medium',
          dueDate: new Date(Date.now() + (i * 2 - 2) * 24 * 60 * 60 * 1000),
          status: 'pending',
        });
      }

      // AI Insights: Churn & Upsell
      const riskScore = isOverdue ? 82 : i === 3 ? 68 : i === 5 || i === 8 || i === 11 ? 48 : 18;
      const riskLevel = riskScore >= 66 ? 'High' : riskScore >= 36 ? 'Medium' : 'Low';

      await AIInsight.create({
        organizationId: organization._id,
        customerId: cust._id,
        insightType: 'churn_analysis',
        riskLevel,
        riskScore,
        riskFactors: isOverdue
          ? ['Unresolved overdue invoice', 'Subscription payment failure recorded']
          : riskScore > 36
          ? ['Moderate interaction gap (18 days)', 'Seat utilization approaching cap']
          : ['Healthy payment history', 'Regular touchpoints'],
        recommendations: isOverdue
          ? ['Send immediate payment link', 'Schedule accounting alignment call']
          : ['Conduct customer satisfaction check', 'Propose upgrade demonstration'],
        explanation: `Customer is flagged as ${riskLevel} risk based on current payment status and communication cadence.`,
        generatedAt: new Date(),
      });

      if (!isOverdue && (i === 1 || i === 2 || i === 6)) {
        await AIInsight.create({
          organizationId: organization._id,
          customerId: cust._id,
          insightType: 'upsell',
          riskLevel: 'Low',
          riskScore: 14,
          upsellOptions: [
            {
              recommendedPlan: 'Enterprise Scale',
              reason: 'Consistent 100% on-time billing and >85% seat quota usage over last 90 days.',
              potentialAdditionalRevenue: 240,
              priority: 'High',
              suggestedTiming: 'Next QBR Review',
            },
          ],
          recommendations: ['Pitch Enterprise Scale annual bundle with 15% multi-seat discount'],
          summary: `${cust.company} demonstrates high feature adoption and expansion readiness.`,
          generatedAt: new Date(),
        });
      }
    }

    console.log('[Seed] Creating 12 Sales Pipeline Leads...');
    const leadRawData = [
      { name: 'Arthur Dent', email: 'arthur@hitchhiker.io', phone: '+1 555-0101', company: 'Galaxy Travel Labs', stage: 'new_lead', value: 2500 },
      { name: 'Ford Prefect', email: 'ford@betelgeuse.com', phone: '+1 555-0102', company: 'Prefect Publishing', stage: 'contacted', value: 4800 },
      { name: 'Trillian Astra', email: 'trillian@subether.org', phone: '+1 555-0103', company: 'SubEther Network', stage: 'qualified', value: 9200 },
      { name: 'Zaphod Beeble', email: 'zaphod@heartofgold.net', phone: '+1 555-0104', company: 'Heart of Gold Ventures', stage: 'proposal_sent', value: 18000 },
      { name: 'Marvin Android', email: 'marvin@siriuscyber.com', phone: '+1 555-0105', company: 'Sirius Cybernetics Corp', stage: 'negotiation', value: 24000 },
      { name: 'Slartibartfast', email: 'slarti@coastlines.design', phone: '+1 555-0106', company: 'Fjord Design Group', stage: 'qualified', value: 6500 },
      { name: 'Deep Thought', email: 'deep@fortytwo.ai', phone: '+1 555-0107', company: 'FortyTwo Compute', stage: 'contacted', value: 12000 },
      { name: 'Eddie Computer', email: 'eddie@shipboard.io', phone: '+1 555-0108', company: 'Shipboard Systems', stage: 'new_lead', value: 3500 },
      { name: 'Gag Halfrunt', email: 'gag@braincare.clinic', phone: '+1 555-0109', company: 'BrainCare Clinics', stage: 'proposal_sent', value: 14500 },
      { name: 'Humma Kavula', email: 'humma@jovianmission.org', phone: '+1 555-0110', company: 'Jovian Mission Group', stage: 'negotiation', value: 32000 },
      { name: 'Fenil Patel', email: 'fenil@cloudcraft.dev', phone: '+1 555-0111', company: 'CloudCraft AI Solutions', stage: 'qualified', value: 15000 },
      { name: 'Elena Gilbert', email: 'elena@mysticlogistics.com', phone: '+1 555-0112', company: 'Mystic Logistics', stage: 'lost', value: 5000 },
    ];

    for (const l of leadRawData) {
      await Lead.create({
        organizationId: organization._id,
        name: l.name,
        email: l.email,
        phone: l.phone,
        company: l.company,
        source: 'inbound',
        stage: l.stage,
        assignedTo: manager._id,
        estimatedValue: l.value,
        notes: `High-intent inbound inquiry from enterprise landing page. Target plan: Professional Growth.`,
        stageHistory: [
          {
            stage: 'new_lead',
            changedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
            changedBy: manager._id,
          },
          ...(l.stage !== 'new_lead'
            ? [
                {
                  stage: l.stage,
                  changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                  changedBy: manager._id,
                },
              ]
            : []),
        ],
      });
    }

    console.log('[Seed] Creating System Notifications...');
    await Notification.create([
      {
        organizationId: organization._id,
        title: 'High-Risk Customer Flagged',
        message: 'Karen Wright (Omni Logistics) has an overdue balance of $1,616.65 and was marked High Risk.',
        type: 'churn_alert',
      },
      {
        organizationId: organization._id,
        title: 'Upcoming Subscription Renewal',
        message: 'Nexus Media Inc. subscription renews in 4 days ($1,490.00).',
        type: 'renewal',
      },
      {
        organizationId: organization._id,
        title: 'New Lead Qualified',
        message: 'Fenil Patel from CloudCraft AI Solutions moved to Qualified stage ($15,000 est. value).',
        type: 'lead_activity',
      },
    ]);

    console.log('[Seed] Creating Companies...');
    const companies = await Company.create([
      {
        organizationId: organization._id,
        name: 'Acme Cloud Systems',
        domain: 'acmecloud.com',
        industry: 'Technology',
        size: '201-500',
        phone: '+1 (555) 910-1122',
        website: 'https://acmecloud.com',
        annualRevenue: 4500000,
        assignedTo: manager._id,
        notes: 'Strategic cloud infrastructure partner',
      },
      {
        organizationId: organization._id,
        name: 'Global Logistics Hub',
        domain: 'globallogistics.io',
        industry: 'Services',
        size: '500+',
        phone: '+1 (555) 880-3344',
        website: 'https://globallogistics.io',
        annualRevenue: 12000000,
        assignedTo: owner._id,
        notes: 'Multinational freight and supply chain software user',
      },
      {
        organizationId: organization._id,
        name: 'Apex Financial Corp',
        domain: 'apexfin.com',
        industry: 'Finance',
        size: '51-200',
        phone: '+1 (555) 770-5566',
        website: 'https://apexfin.com',
        annualRevenue: 8200000,
        assignedTo: manager._id,
      },
      {
        organizationId: organization._id,
        name: 'BioHealth Technologies',
        domain: 'biohealth.tech',
        industry: 'Healthcare',
        size: '11-50',
        phone: '+1 (555) 660-7788',
        website: 'https://biohealth.tech',
        annualRevenue: 2400000,
        assignedTo: employee._id,
      },
    ]);

    console.log('[Seed] Creating Contacts...');
    const contacts = await Contact.create([
      {
        organizationId: organization._id,
        firstName: 'Marcus',
        lastName: 'Vance',
        email: 'm.vance@acmecloud.com',
        phone: '+1 (555) 910-1123',
        jobTitle: 'VP of Technology',
        department: 'Engineering',
        companyId: companies[0]._id,
        isPrimary: true,
        assignedTo: manager._id,
      },
      {
        organizationId: organization._id,
        firstName: 'Sarah',
        lastName: 'Connor',
        email: 's.connor@globallogistics.io',
        phone: '+1 (555) 880-3345',
        jobTitle: 'Head of Operations',
        department: 'Operations',
        companyId: companies[1]._id,
        isPrimary: true,
        assignedTo: owner._id,
      },
      {
        organizationId: organization._id,
        firstName: 'Arthur',
        lastName: 'Dent',
        email: 'a.dent@apexfin.com',
        phone: '+1 (555) 770-5567',
        jobTitle: 'Chief Financial Officer',
        department: 'Finance',
        companyId: companies[2]._id,
        isPrimary: true,
        assignedTo: manager._id,
      },
    ]);

    console.log('[Seed] Creating Sales Pipeline & Deals...');
    const defaultPipeline = await Pipeline.create({
      organizationId: organization._id,
      name: 'Core Enterprise Pipeline',
      isDefault: true,
    });

    const deals = await Deal.create([
      {
        organizationId: organization._id,
        title: 'Acme Cloud - Enterprise Multi-Year Migration',
        value: 48000,
        currency: 'USD',
        pipelineId: defaultPipeline._id,
        stage: 'negotiation',
        probability: 75,
        expectedCloseDate: new Date(Date.now() + 15 * 86400000),
        companyId: companies[0]._id,
        contactId: contacts[0]._id,
        assignedTo: manager._id,
        priority: 'urgent',
        notes: 'Finalizing security review and compliance SLA.',
      },
      {
        organizationId: organization._id,
        title: 'Global Logistics - Automated Fleet Tracking Module',
        value: 36000,
        currency: 'USD',
        pipelineId: defaultPipeline._id,
        stage: 'proposal',
        probability: 50,
        expectedCloseDate: new Date(Date.now() + 25 * 86400000),
        companyId: companies[1]._id,
        contactId: contacts[1]._id,
        assignedTo: owner._id,
        priority: 'high',
      },
      {
        organizationId: organization._id,
        title: 'Apex Financial - Analytics Dashboard & Reporting',
        value: 24000,
        currency: 'USD',
        pipelineId: defaultPipeline._id,
        stage: 'closed_won',
        probability: 100,
        actualCloseDate: new Date(Date.now() - 5 * 86400000),
        companyId: companies[2]._id,
        contactId: contacts[2]._id,
        assignedTo: manager._id,
        priority: 'medium',
      },
      {
        organizationId: organization._id,
        title: 'BioHealth Tech - Starter Cloud License',
        value: 12000,
        currency: 'USD',
        pipelineId: defaultPipeline._id,
        stage: 'discovery',
        probability: 10,
        expectedCloseDate: new Date(Date.now() + 45 * 86400000),
        companyId: companies[3]._id,
        assignedTo: employee._id,
        priority: 'low',
      },
    ]);

    console.log('[Seed] Creating Calendar Events...');
    await CalendarEvent.create([
      {
        organizationId: organization._id,
        title: 'Acme Cloud - Executive Architecture Review',
        description: 'Review SOC2 and HIPAA compliance requirements with Marcus Vance.',
        eventType: 'meeting',
        startDate: new Date(Date.now() + 24 * 3600000),
        endDate: new Date(Date.now() + 25 * 3600000),
        location: 'Virtual Zoom Room',
        meetUrl: 'https://meet.google.com/crm-acme-review',
        createdBy: manager._id,
        status: 'scheduled',
      },
      {
        organizationId: organization._id,
        title: 'Global Logistics - Q4 Renewal Check-in Call',
        description: 'Review contract usage, seat expansion, and discount tiers.',
        eventType: 'renewal',
        startDate: new Date(Date.now() + 72 * 3600000),
        endDate: new Date(Date.now() + 73 * 3600000),
        createdBy: owner._id,
        status: 'scheduled',
      },
    ]);

    console.log('[Seed] Creating Support Tickets...');
    const firstCustomer = await Customer.findOne({ organizationId: organization._id });
    if (firstCustomer) {
      await SupportTicket.create([
        {
          organizationId: organization._id,
          ticketNumber: 'TCK-1001',
          subject: 'Stripe Webhook Sync Delay on Renewal Invoice',
          description: 'Payment succeeded on payment gateway but subscription invoice took 40 minutes to reflect as paid.',
          customerId: firstCustomer._id,
          priority: 'urgent',
          status: 'in_progress',
          assignedTo: employee._id,
          category: 'billing',
          messages: [
            {
              sender: employee._id,
              senderName: 'Marcus Chen',
              senderType: 'agent',
              content: 'Investigating webhook latency with our payment infrastructure team.',
              createdAt: new Date(Date.now() - 3600000),
            },
          ],
        },
        {
          organizationId: organization._id,
          ticketNumber: 'TCK-1002',
          subject: 'Request for SSO / SAML 2.0 Integration Guide',
          description: 'Our security team requires SAML 2.0 documentation for Okta authentication setup.',
          customerId: firstCustomer._id,
          priority: 'medium',
          status: 'open',
          assignedTo: manager._id,
          category: 'technical',
          messages: [
            {
              sender: firstCustomer._id,
              senderName: firstCustomer.name,
              senderType: 'customer',
              content: 'Please provide Okta SAML metadata XML file.',
              createdAt: new Date(Date.now() - 7200000),
            },
          ],
        },
      ]);
    }

    console.log('[Seed] Creating Documents...');
    await Document.create([
      {
        organizationId: organization._id,
        title: 'Master Services Agreement (MSA) 2026',
        fileName: 'sample-msa-2026.pdf',
        originalName: 'MSA-Standard-v2.pdf',
        filePath: 'server/uploads/documents/sample-msa-2026.pdf',
        fileSize: 245000,
        mimeType: 'application/pdf',
        category: 'Contract',
        uploadedBy: owner._id,
        eSignature: {
          required: true,
          status: 'signed',
          signerName: 'David Miller',
          signerEmail: 'owner@acmesaas.io',
          signatureHash: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          signedAt: new Date(Date.now() - 5 * 86400000),
          ipAddress: '192.168.1.10',
        },
      },
      {
        organizationId: organization._id,
        title: 'Acme Cloud Systems - Enterprise Solution Proposal',
        fileName: 'acme-cloud-proposal.pdf',
        originalName: 'Acme-Proposal-v4.pdf',
        filePath: 'server/uploads/documents/acme-cloud-proposal.pdf',
        fileSize: 512000,
        mimeType: 'application/pdf',
        category: 'Proposal',
        uploadedBy: manager._id,
        eSignature: {
          required: true,
          status: 'pending',
        },
      },
    ]);

    console.log('[Seed] Creating Automation Rules...');
    const rule1 = await AutomationRule.create({
      organizationId: organization._id,
      name: 'Auto-Task on Closed Won Deal',
      description: 'Automatically creates customer onboarding handover task when deal reaches Closed Won stage.',
      triggerType: 'deal_won',
      actions: [
        {
          actionType: 'create_task',
          payload: { title: 'Schedule Customer Onboarding Call' },
        },
      ],
      isActive: true,
      createdBy: manager._id,
      executionCount: 1,
    });

    await AutomationExecution.create({
      organizationId: organization._id,
      ruleId: rule1._id,
      triggerEvent: 'deal_won',
      status: 'success',
      logs: ['Trigger: deal_won', 'Created task: Schedule Customer Onboarding Call'],
      executedAt: new Date(Date.now() - 86400000),
    });

    console.log('[Seed] Creating Tracked Outbound Email Logs...');
    await EmailLog.insertMany([
      {
        organizationId: organization._id,
        recipient: { name: customers[0].name, email: customers[0].email },
        sender: { name: owner.name, email: owner.email },
        subject: 'Welcome to Acme SaaS Innovations — Enterprise Onboarding',
        textBody: 'Welcome aboard! Your dedicated customer success portal is active.',
        templateType: 'customer_onboarding',
        status: 'delivered',
        provider: 'mock',
        providerMessageId: 'msg_acme_onboard_001',
        relatedEntityType: 'customer',
        relatedEntityId: customers[0]._id,
        sentBy: owner._id,
        sentAt: new Date(Date.now() - 6 * 86400000),
      },
      {
        organizationId: organization._id,
        recipient: { name: customers[4].name, email: customers[4].email },
        sender: { name: owner.name, email: owner.email },
        subject: 'Action Required: Invoice ACME-2026-0005 Payment Reminder',
        textBody: 'Your subscription invoice ACME-2026-0005 is currently overdue. Please settle via your Client Portal.',
        templateType: 'invoice_notice',
        status: 'sent',
        provider: 'mock',
        providerMessageId: 'msg_acme_inv_005',
        relatedEntityType: 'customer',
        relatedEntityId: customers[4]._id,
        sentBy: manager._id,
        sentAt: new Date(Date.now() - 2 * 86400000),
      },
      {
        organizationId: organization._id,
        recipient: { name: customers[1].name, email: customers[1].email },
        sender: { name: manager.name, email: manager.email },
        subject: 'Upcoming Annual Subscription Renewal Review',
        textBody: 'Your annual Growth Pro plan renews next month. Let us review your team expansion seats.',
        templateType: 'renewal_reminder',
        status: 'delivered',
        provider: 'mock',
        providerMessageId: 'msg_acme_renew_002',
        relatedEntityType: 'customer',
        relatedEntityId: customers[1]._id,
        sentBy: manager._id,
        sentAt: new Date(Date.now() - 1 * 86400000),
      },
      {
        organizationId: organization._id,
        recipient: { name: customers[2].name, email: customers[2].email },
        sender: { name: employee.name, email: employee.email },
        subject: 'Q4 Strategic Business Review & API Usage Metrics',
        textBody: 'Sharing your latest quarterly usage insights and retention roadmap.',
        templateType: 'custom',
        status: 'delivered',
        provider: 'mock',
        providerMessageId: 'msg_acme_qbr_003',
        relatedEntityType: 'customer',
        relatedEntityId: customers[2]._id,
        sentBy: employee._id,
        sentAt: new Date(Date.now() - 12 * 3600000),
      },
    ]);

    console.log('===============================================================');
    console.log('✅ SEED COMPLETED SUCCESSFULLY!');
    console.log('===============================================================');
    console.log('🏢 Demo Organization: Acme SaaS Innovations (acme-saas)');
    console.log('');
    console.log('🔑 DEMO LOGIN CREDENTIALS (Password for all: Password123!):');
    console.log('  1. Super Admin: admin@smartcrm.io');
    console.log('  2. Org Owner:   owner@acmesaas.io');
    console.log('  3. Manager:     manager@acmesaas.io');
    console.log('  4. Employee:    employee@acmesaas.io');
    console.log('===============================================================');
  } catch (error) {
    console.error('[Seed] Error seeding database:', error);
    throw error;
  }
};

// If run directly via CLI
if (process.argv[1]?.endsWith('seed.js')) {
  seedDatabase()
    .then(() => {
      console.log('[Seed] Script finished.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed] Script terminated with error:', err);
      process.exit(1);
    });
}
