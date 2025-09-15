import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Editor } from '@tinymce/tinymce-react';
import { FiUser, FiUpload, FiToggleLeft, FiToggleRight, FiInfo, FiSave, FiChevronLeft, FiMapPin, FiGlobe, FiFacebook, FiYoutube, FiTwitter, FiLinkedin } from 'react-icons/fi';

// World Countries API
const COUNTRIES_API = 'https://restcountries.com/v3.1/all';

const EnhancedUserForm = ({ isEditing = false }) => {
  // Form state
  const [formData, setFormData] = useState({
    firstName: isEditing ? 'Robin' : '',
    lastName: isEditing ? 'Ray' : '',
    email: isEditing ? 'robin@farzacademy.com' : '',
    mobile: isEditing ? '1234512345' : '',
    password: '',
    role: isEditing ? 'Instructor' : '',
    address: isEditing ? '123 Main St, London' : '',
    country: isEditing ? 'United Kingdom' : '',
    state: isEditing ? 'England' : '',
    city: isEditing ? 'London' : '',
    pincode: isEditing ? '10001' : '',
    status: isEditing ? true : false,
    details: isEditing ? '<p>Instructor details here</p>' : '',
    facebook: isEditing ? 'robinray' : '',
    youtube: isEditing ? 'robinray' : '',
    twitter: isEditing ? 'robinray' : '',
    linkedin: isEditing ? 'robin-ray' : ''
  });

  // Image upload state
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(isEditing ? 'https://randomuser.me/api/portraits/men/1.jpg' : '');
  const fileInputRef = useRef(null);

  // Location data
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Editor configuration
  const editorRef = useRef(null);
  
  // Fetch countries on component mount
  useEffect(() => {
    const fetchCountries = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(COUNTRIES_API);
        const data = await response.json();
        // Sort countries by name
        const sortedCountries = data
          .map(country => ({
            name: country.name.common,
            code: country.cca2
          }))
          .sort((a, b) => a.name.localeCompare(b.name));
        
        setCountries(sortedCountries);
      } catch (error) {
        console.error('Error fetching countries:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCountries();
  }, []);

  // For demo purposes - simulating states and cities
  useEffect(() => {
    if (formData.country) {
      console.log(`Country selected: ${formData.country}`);
      // In a real application, you would fetch states based on the selected country
      // For demo, we'll provide some realistic states based on common countries
      let countryStates = [];
      
      if (formData.country === 'United States') {
        countryStates = [
          { name: 'California', code: 'CA' },
          { name: 'New York', code: 'NY' },
          { name: 'Texas', code: 'TX' },
          { name: 'Florida', code: 'FL' },
          { name: 'Illinois', code: 'IL' },
        ];
      } else if (formData.country === 'India') {
        countryStates = [
          { name: 'Maharashtra', code: 'MH' },
          { name: 'Karnataka', code: 'KA' },
          { name: 'Tamil Nadu', code: 'TN' },
          { name: 'Delhi', code: 'DL' },
          { name: 'Gujarat', code: 'GJ' },
        ];
      } else if (formData.country === 'United Kingdom') {
        countryStates = [
          { name: 'England', code: 'ENG' },
          { name: 'Scotland', code: 'SCT' },
          { name: 'Wales', code: 'WLS' },
          { name: 'Northern Ireland', code: 'NIR' },
        ];
      } else if (formData.country === 'Canada') {
        countryStates = [
          { name: 'Ontario', code: 'ON' },
          { name: 'Quebec', code: 'QC' },
          { name: 'British Columbia', code: 'BC' },
          { name: 'Alberta', code: 'AB' },
          { name: 'Manitoba', code: 'MB' },
        ];
      } else if (formData.country === 'Australia') {
        countryStates = [
          { name: 'New South Wales', code: 'NSW' },
          { name: 'Victoria', code: 'VIC' },
          { name: 'Queensland', code: 'QLD' },
          { name: 'Western Australia', code: 'WA' },
          { name: 'South Australia', code: 'SA' },
        ];
      } else {
        // For other countries, provide generic state names
        countryStates = [
          { name: 'State 1', code: 'ST1' },
          { name: 'State 2', code: 'ST2' },
          { name: 'State 3', code: 'ST3' },
          { name: 'State 4', code: 'ST4' },
          { name: 'State 5', code: 'ST5' },
        ];
      }
      
      setStates(countryStates);
      console.log(`States loaded for ${formData.country}:`, countryStates);
      
      // Reset state and city when country changes
      if (!isEditing) {
        setFormData(prev => ({
          ...prev,
          state: '',
          city: ''
        }));
      }
    } else {
      setStates([]);
      setCities([]);
    }
  }, [formData.country, isEditing]);

  // For demo purposes - simulating cities
  useEffect(() => {
    if (formData.state) {
      console.log(`State selected: ${formData.state}`);
      // In a real application, you would fetch cities based on the selected state
      // For demo, we'll provide some realistic cities based on common states
      let stateCities = [];
      
      // US States
      if (formData.state === 'California') {
        stateCities = [
          { name: 'Los Angeles', code: 'LA' },
          { name: 'San Francisco', code: 'SF' },
          { name: 'San Diego', code: 'SD' },
          { name: 'San Jose', code: 'SJ' },
        ];
      } else if (formData.state === 'New York') {
        stateCities = [
          { name: 'New York City', code: 'NYC' },
          { name: 'Buffalo', code: 'BUF' },
          { name: 'Rochester', code: 'ROC' },
          { name: 'Syracuse', code: 'SYR' },
        ];
      // India States  
      } else if (formData.state === 'Maharashtra') {
        stateCities = [
          { name: 'Mumbai', code: 'MUM' },
          { name: 'Pune', code: 'PUN' },
          { name: 'Nagpur', code: 'NAG' },
          { name: 'Thane', code: 'THA' },
        ];
      } else if (formData.state === 'Karnataka') {
        stateCities = [
          { name: 'Bangalore', code: 'BLR' },
          { name: 'Mysore', code: 'MYS' },
          { name: 'Hubli', code: 'HBL' },
          { name: 'Mangalore', code: 'MNG' },
        ];
      // UK Regions  
      } else if (formData.state === 'England') {
        stateCities = [
          { name: 'London', code: 'LON' },
          { name: 'Manchester', code: 'MAN' },
          { name: 'Birmingham', code: 'BIR' },
          { name: 'Liverpool', code: 'LIV' },
        ];
      } else if (formData.state === 'Scotland') {
        stateCities = [
          { name: 'Edinburgh', code: 'EDI' },
          { name: 'Glasgow', code: 'GLA' },
          { name: 'Aberdeen', code: 'ABD' },
          { name: 'Dundee', code: 'DUN' },
        ];
      } else {
        // For other states, provide generic city names
        stateCities = [
          { name: 'City 1', code: 'CTY1' },
          { name: 'City 2', code: 'CTY2' },
          { name: 'City 3', code: 'CTY3' },
          { name: 'City 4', code: 'CTY4' },
        ];
      }
      
      setCities(stateCities);
      console.log(`Cities loaded for ${formData.state}:`, stateCities);
      
      // Reset city when state changes
      if (!isEditing) {
        setFormData(prev => ({
          ...prev,
          city: ''
        }));
      }
    } else {
      setCities([]);
    }
  }, [formData.state, isEditing]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const fileReader = new FileReader();
      fileReader.onload = () => {
        setPreviewUrl(fileReader.result);
      };
      fileReader.readAsDataURL(file);
    }
  };

  // Handle status toggle
  const toggleStatus = () => {
    setFormData(prev => ({
      ...prev,
      status: !prev.status
    }));
  };

  // Handle editor content change
  const handleEditorChange = (content) => {
    setFormData(prev => ({
      ...prev,
      details: content
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the data to your API
    console.log('Form data submitted:', {
      ...formData,
      image: selectedImage
    });
    
    // Show success message or redirect
    alert(isEditing ? 'User updated successfully!' : 'User added successfully!');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="border-b pb-4 mb-6">
        <h3 className="text-2xl font-bold text-gray-800">{isEditing ? 'Edit User' : 'Add User'}</h3>
        <p className="text-gray-500 mt-1">Fill in the information below to {isEditing ? 'update' : 'create'} a user</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Personal Information */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FiUser className="mr-2" /> Personal Information
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name<span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                name="firstName"
                placeholder="Enter First Name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.firstName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name<span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                name="lastName"
                placeholder="Enter Last Name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.lastName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email<span className="text-red-500">*</span>
              </label>
              <input 
                type="email" 
                name="email"
                placeholder="Enter Email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mobile<span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                name="mobile"
                placeholder="Enter Mobile"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.mobile}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password{!isEditing && <span className="text-red-500">*</span>}
                {isEditing && <span className="text-xs text-gray-500 ml-2">(Leave blank to keep current)</span>}
              </label>
              <input 
                type="password" 
                name="password"
                placeholder="••••••••"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.password}
                onChange={handleInputChange}
                required={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Role<span className="text-red-500">*</span>
              </label>
              <select 
                name="role"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.role}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a Role</option>
                <option value="Student">Student</option>
                <option value="Instructor">Instructor</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Address Information */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FiMapPin className="mr-2" /> Address Information
          </h4>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea 
              name="address"
              rows="3"
              placeholder="Enter address"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={formData.address}
              onChange={handleInputChange}
            ></textarea>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Country
              </label>
              <select 
                name="country"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.country}
                onChange={handleInputChange}
                disabled={isLoading}
              >
                <option value="">Select a Country</option>
                {countries.map(country => (
                  <option key={country.code} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>
              {isLoading && <p className="text-xs text-gray-500 mt-1">Loading countries...</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State/Province
              </label>
              <select 
                name="state"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.state}
                onChange={handleInputChange}
                disabled={!formData.country}
              >
                <option value="">Select a State</option>
                {states.map(state => (
                  <option key={state.code} value={state.name}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City
              </label>
              <select 
                name="city"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.city}
                onChange={handleInputChange}
                disabled={!formData.state}
              >
                <option value="">Select a City</option>
                {cities.map(city => (
                  <option key={city.code} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pincode/Zipcode
              </label>
              <input 
                type="text" 
                name="pincode"
                placeholder="Enter pincode"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.pincode}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>
        
        {/* Image Upload */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FiUpload className="mr-2" /> Profile Image
          </h4>
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="flex-shrink-0">
              {previewUrl ? (
                <div className="relative group">
                  <img 
                    src={previewUrl} 
                    alt="User" 
                    className="w-32 h-32 object-cover rounded-full border-2 border-gray-200"
                  />
                  <div 
                    className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    onClick={() => fileInputRef.current.click()}
                  >
                    <span className="text-white text-sm">Change</span>
                  </div>
                </div>
              ) : (
                <div 
                  className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
                  onClick={() => fileInputRef.current.click()}
                >
                  <FiUser size={40} className="text-gray-500" />
                </div>
              )}
            </div>
            <div className="flex-grow">
              <p className="text-sm text-gray-700 mb-2">Upload a profile picture for the user.</p>
              <p className="text-xs text-gray-500 mb-4">Recommended size: 625x625 pixels. Max file size: 2MB.</p>
              <input 
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <button 
                type="button"
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center"
                onClick={() => fileInputRef.current.click()}
              >
                <FiUpload className="mr-2" /> Choose Image
              </button>
            </div>
          </div>
        </div>
        
        {/* Status */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FiToggleRight className="mr-2" /> Status
          </h4>
          <div className="flex items-center space-x-4">
            <button 
              type="button" 
              className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
                formData.status 
                  ? 'bg-green-100 text-green-800 hover:bg-green-200'
                  : 'bg-red-100 text-red-800 hover:bg-red-200'
              } transition-colors`}
              onClick={toggleStatus}
            >
              {formData.status ? (
                <>
                  <FiToggleRight size={20} />
                  <span>Active</span>
                </>
              ) : (
                <>
                  <FiToggleLeft size={20} />
                  <span>Inactive</span>
                </>
              )}
            </button>
            <span className="text-sm text-gray-500">
              Click to toggle user status
            </span>
          </div>
        </div>
        
        {/* Rich Text Editor for Details */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FiInfo className="mr-2" /> User Details
          </h4>
          <div className="border rounded-lg overflow-hidden">
            <Editor
              apiKey="your-tinymce-api-key" // Replace with your TinyMCE API key or use the free one
              onInit={(evt, editor) => editorRef.current = editor}
              initialValue={formData.details}
              init={{
                height: 300,
                menubar: true,
                plugins: [
                  'advlist autolink lists link image charmap print preview anchor',
                  'searchreplace visualblocks code fullscreen',
                  'insertdatetime media table paste code help wordcount'
                ],
                toolbar: 'undo redo | formatselect | ' +
                  'bold italic backcolor | alignleft aligncenter ' +
                  'alignright alignjustify | bullist numlist outdent indent | ' +
                  'removeformat | help',
                content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
              }}
              onEditorChange={handleEditorChange}
            />
          </div>
        </div>
        
        {/* Social Media Profiles */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FiGlobe className="mr-2" /> Social Profiles
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <FiFacebook className="mr-1" /> Facebook URL
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  facebook.com/
                </span>
                <input 
                  type="text" 
                  name="facebook"
                  placeholder="username"
                  className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={formData.facebook}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <FiYoutube className="mr-1" /> Youtube URL
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  youtube.com/
                </span>
                <input 
                  type="text" 
                  name="youtube"
                  placeholder="channel"
                  className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={formData.youtube}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <FiTwitter className="mr-1" /> Twitter URL
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  twitter.com/
                </span>
                <input 
                  type="text" 
                  name="twitter"
                  placeholder="username"
                  className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={formData.twitter}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <FiLinkedin className="mr-1" /> LinkedIn URL
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  linkedin.com/in/
                </span>
                <input 
                  type="text" 
                  name="linkedin"
                  placeholder="profile"
                  className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={formData.linkedin}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-4 pt-4 border-t">
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 rounded-md text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center"
          >
            <FiSave className="mr-2" />
            {isEditing ? 'Update User' : 'Add User'}
          </button>
          <Link 
            to="/users" 
            className="px-6 py-3 bg-white border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 flex items-center"
          >
            <FiChevronLeft className="mr-2" />
            Back to Users
          </Link>
        </div>
      </form>
    </div>
  );
};

export default EnhancedUserForm; 