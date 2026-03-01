import { getAllCourses, getCourseBySlug } from '../../models/catalog/courses.js';
import { getSectionsByCourseSlug } from '../../models/catalog/catalog.js';

// Route handler for the course catalog list page
const catalogPage = async (req, res) => {
    // Model functions are async, so we must await them
    const courses = await getAllCourses();
    
     console.log(courses); 

    res.render('catalog/list', {
        title: 'Course Catalog',
        courses: courses
    });
};

// Used AI here to help me understand why my original code was not working. 
// Route handler for the departments page
const departmentsPage = async (req, res) => {
    // Get all courses
    const courses = await getAllCourses();
    
    // Group courses by department
    const departments = {};
    courses.forEach(course => {
        const deptName = course.department;
        if (!departments[deptName]) {
            departments[deptName] = [];
        }
        // Transform to match view expectations
        departments[deptName].push({
            id: course.slug,
            title: course.name,
            description: course.description,
            credits: course.creditHours,
            sections: [] // Empty array since we're not loading sections for this view
        });
    });
    
    res.render('departments', {
        title: 'Departments',
        departments: departments
    });
};

// Route handler for individual course detail pages
const courseDetailPage = async (req, res, next) => {
    const courseSlug = req.params.slugId;
    
    // Model functions are async, so we must await them
    const course = await getCourseBySlug(courseSlug);
    
    // Our model returns empty object {} when not found, not null
    // Check if the object is empty using Object.keys()
    if (Object.keys(course).length === 0) {
        const err = new Error(`Course ${courseSlug} not found`);
        err.status = 404;
        return next(err);
    }
    
    // Get sections (course offerings) separately from the catalog
    // Pass the sortBy parameter directly to the model - PostgreSQL handles the sorting
    const sortBy = req.query.sort || 'time';
    const sections = await getSectionsByCourseSlug(courseSlug, sortBy);
    
    console.log('Course:', course);
    console.log('Sections:', sections);
    console.log('Query params:', req.query);
    
    res.render('catalog/detail', {
        title: `${course.courseCode} - ${course.name}`,
        course: course,
        sections: sections,
        currentSort: sortBy,
        queryParams: req.query
    });
};

export { catalogPage, departmentsPage, courseDetailPage };