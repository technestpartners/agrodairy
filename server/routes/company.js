const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/company/infrastructure
router.get('/infrastructure', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM infrastructure_items ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching infrastructure:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/company/team
router.get('/team', async (req, res) => {
  const fallback = [
    { id: 1, name: 'J.P. Vora', position: 'Managing Partner', bio: '25+ years of agricultural commodities procurement, export development, and global trade across Asia, Middle East, and Europe.', email: 'agrodairyexportllp@gmail.com', phone: '+91 90233 63680', sort_order: 1 },
    { id: 2, name: 'Kalpesh Thummar', position: 'Managing Partner', bio: 'Oversees strategic agricultural sourcing, international supply chain operations, processing facility quality control, optical Sortex grading, and port dispatch management.', email: 'info@agrodairyexportllp.com', phone: '+91 76984 76178', sort_order: 2 }
  ];

  try {
    const [rows] = await pool.query('SELECT * FROM team_members WHERE is_active = 1 ORDER BY sort_order ASC');
    if (!rows || rows.length === 0) {
      return res.json({ success: true, data: fallback });
    }
    const filtered = [];
    const seen = new Set();
    for (const r of rows) {
      const lower = (r.name || '').toLowerCase();
      const isVora = lower.includes('vora');
      const isKalpesh = lower.includes('kalpesh');
      if (isVora || isKalpesh) {
        const key = isVora ? 'vora' : 'kalpesh';
        if (!seen.has(key)) {
          seen.add(key);
          filtered.push({
            ...r,
            position: 'Managing Partner',
            phone: r.phone || (isKalpesh ? '+91 76984 76178' : '+91 90233 63680')
          });
        }
      }
    }
    res.json({ success: true, data: filtered.length > 0 ? filtered : fallback });
  } catch (error) {
    console.error('Error fetching team members:', error);
    res.json({ success: true, data: fallback });
  }
});

// GET /api/company/testimonials
router.get('/testimonials', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM testimonials WHERE is_active = 1 ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/company/faqs
router.get('/faqs', async (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM faqs WHERE is_active = 1';
    const params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY sort_order ASC, id ASC';

    const [rows] = await pool.query(query, params);
    const seen = new Set();
    const uniqueRows = rows.filter((row) => {
      const key = (row.question || '').trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    res.json({ success: true, data: uniqueRows });
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/company/contact
router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, company, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and message.' });
    }

    // Save as inquiry with General contact tag
    const [countRows] = await pool.query('SELECT COUNT(*) as cnt FROM inquiries');
    const seq = (countRows[0].cnt + 1).toString().padStart(4, '0');
    const year = new Date().getFullYear();
    const inquiryNumber = `CON-${year}-${seq}`;

    await pool.query(`
      INSERT INTO inquiries (
        inquiry_number, name, company, email, phone, country,
        product_variant, message, status, ip_address, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'Contact Inquiry', ?, ?, 'new', ?, NOW(), NOW())
    `, [
      inquiryNumber, name, company || null, email, phone || 'N/A',
      subject || 'General Inquiry', message, req.ip || '127.0.0.1'
    ]);

    res.json({ success: true, message: 'Your message has been received. Our export trade desk will contact you promptly.' });
  } catch (error) {
    console.error('Error in contact:', error);
    res.status(500).json({ success: false, message: 'Server error submitting contact' });
  }
});

// POST /api/company/newsletter
router.post('/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    await pool.query(`
      INSERT INTO newsletter_subscribers (email, is_active, ip_address, created_at, updated_at)
      VALUES (?, 1, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE is_active = 1, updated_at = NOW()
    `, [email, req.ip || '127.0.0.1']);

    res.json({ success: true, message: 'Subscribed to global commodity export updates successfully.' });
  } catch (error) {
    console.error('Error in newsletter:', error);
    res.status(500).json({ success: false, message: 'Subscription failed' });
  }
});

// GET /api/company/settings
router.get('/settings', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT `key`, `value`, `group`, `label` FROM settings');
    const settingsMap = {};
    rows.forEach(r => {
      settingsMap[r.key] = r.value;
    });
    res.json({ success: true, data: settingsMap, raw: rows });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/company/gallery
router.get('/gallery', async (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM gallery_items WHERE is_active = 1';
    const params = [];
    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }
    query += ' ORDER BY sort_order ASC, id ASC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching gallery items:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/company/search?q=...
router.get('/search', async (req, res) => {
  const rawQuery = String(req.query.q || '').trim().slice(0, 100);
  if (rawQuery.length < 2) {
    return res.json({
      success: true,
      query: rawQuery,
      total: 0,
      data: {
        products: [],
        certifications: [],
        hsCodes: [],
        faqs: [],
        gallery: [],
        blogs: []
      }
    });
  }

  const lowerQuery = rawQuery.toLowerCase();
  const like = `%${lowerQuery}%`;
  const prefix = `${lowerQuery}%`;

  const safeQuery = async (sql, params) => {
    try {
      const [rows] = await pool.query(sql, params);
      return Array.isArray(rows) ? rows : [];
    } catch (err) {
      console.error('Search sub-query failed:', err.message);
      return [];
    }
  };

  try {
    const [products, certifications, hsCodes, faqs, gallery, blogs] = await Promise.all([
      safeQuery(
        `SELECT p.id, p.name, p.slug, p.sku, p.short_description, p.origin, p.grade_variety,
                p.hs_code, p.moq, p.moq_unit, p.main_image,
                c.name AS category_name, c.slug AS category_slug
         FROM products p
         LEFT JOIN product_categories c ON p.category_id = c.id
         WHERE p.is_active = 1
           AND (LOWER(COALESCE(p.name, '')) LIKE ?
                OR LOWER(COALESCE(p.short_description, '')) LIKE ?
                OR LOWER(COALESCE(p.description, '')) LIKE ?
                OR LOWER(COALESCE(p.hs_code, '')) LIKE ?
                OR LOWER(COALESCE(p.grade_variety, '')) LIKE ?
                OR LOWER(COALESCE(p.origin, '')) LIKE ?
                OR LOWER(COALESCE(c.name, '')) LIKE ?)
         ORDER BY CASE WHEN LOWER(COALESCE(p.name, '')) LIKE ? THEN 0 ELSE 1 END, p.is_featured DESC, p.sort_order ASC, p.id ASC
         LIMIT 18`,
        [like, like, like, like, like, like, like, prefix]
      ),
      safeQuery(
        `SELECT id, title, slug, certificate_no, issuing_body, issue_date, expiry_date, file_path, status, description
         FROM certifications
         WHERE is_active = 1
           AND (LOWER(COALESCE(title, '')) LIKE ?
                OR LOWER(COALESCE(certificate_no, '')) LIKE ?
                OR LOWER(COALESCE(issuing_body, '')) LIKE ?
                OR LOWER(COALESCE(description, '')) LIKE ?)
         ORDER BY sort_order ASC, id ASC
         LIMIT 12`,
        [like, like, like, like]
      ),
      safeQuery(
        `SELECT id, hs_code, product_name, category, gst_export_incentive, standard_description
         FROM hs_codes
         WHERE LOWER(COALESCE(hs_code, '')) LIKE ?
            OR LOWER(COALESCE(product_name, '')) LIKE ?
            OR LOWER(COALESCE(category, '')) LIKE ?
            OR LOWER(COALESCE(standard_description, '')) LIKE ?
         ORDER BY CASE WHEN LOWER(COALESCE(hs_code, '')) LIKE ? THEN 0 ELSE 1 END, id ASC
         LIMIT 15`,
        [like, like, like, like, prefix]
      ),
      safeQuery(
        `SELECT id, question, answer, category
         FROM faqs
         WHERE is_active = 1
           AND (LOWER(COALESCE(question, '')) LIKE ?
                OR LOWER(COALESCE(answer, '')) LIKE ?
                OR LOWER(COALESCE(category, '')) LIKE ?)
         ORDER BY sort_order ASC, id ASC
         LIMIT 12`,
        [like, like, like]
      ),
      safeQuery(
        `SELECT id, title, category, category_slug, image, location, badge, description
         FROM gallery_items
         WHERE is_active = 1
           AND (LOWER(COALESCE(title, '')) LIKE ?
                OR LOWER(COALESCE(category, '')) LIKE ?
                OR LOWER(COALESCE(location, '')) LIKE ?
                OR LOWER(COALESCE(description, '')) LIKE ?)
         ORDER BY sort_order ASC, id ASC
         LIMIT 12`,
        [like, like, like, like]
      ),
      safeQuery(
        `SELECT b.id, b.title, b.slug, b.excerpt, b.published_at, c.name AS category_name
         FROM blogs b
         LEFT JOIN blog_categories c ON b.category_id = c.id
         WHERE b.is_published = 1
           AND (LOWER(COALESCE(b.title, '')) LIKE ?
                OR LOWER(COALESCE(b.excerpt, '')) LIKE ?
                OR LOWER(COALESCE(b.content, '')) LIKE ?)
         ORDER BY b.published_at DESC
         LIMIT 10`,
        [like, like, like]
      )
    ]);

    const total =
      products.length +
      certifications.length +
      hsCodes.length +
      faqs.length +
      gallery.length +
      blogs.length;

    res.json({
      success: true,
      query: rawQuery,
      total,
      data: {
        products,
        certifications,
        hsCodes,
        faqs,
        gallery,
        blogs
      }
    });
  } catch (error) {
    console.error('Error executing global search:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
