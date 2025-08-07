import React, { useState, useMemo, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Modal,
  Linking,
  ActivityIndicator,
  Dimensions,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { Asset } from 'expo-asset';
import DropdownPicker from './DropdownPicker';
import { useTheme, useFontSizes, colors } from './ThemeProvider';

interface ContentItem {
  _id: string;
  id: string;
  rfiName: string;
  rfiTemplateDescription: string;
  contentLibrary: string;
  project: string;
  files: {
    originalName: string;
    filename: string;
    fileId: string;
  } | null;
  data: Array<{
    id: string;
    domain: string;
    department: string;
    searchedCategory: string;
    contentLibrary: string;
    project: string;
    agents: string[];
    startDate: string;
    completionDate: string;
  }>;
  createdAt: string;
  updatedAt: string;
  assignedRFI: {
    assignedTo: string;
    name: string;
    type: string;
    rfiName: string;
    status: string;
  };
}

interface ContentLibraryScreenProps {
  onNavigateToChat?: (query: string) => void;
}

// API Configuration
// For mobile development, we need to use the host machine's IP address
const getApiBaseUrl = () => {
  const HOST_IP = '192.168.1.102'; // Your actual IP address
  return `http://${HOST_IP}:3000`; // Same as web implementation
};

const API_BASE_URL = getApiBaseUrl();

const ContentLibraryScreen: React.FC<ContentLibraryScreenProps> = ({ onNavigateToChat }) => {
  const { isDarkMode } = useTheme();
  const theme = isDarkMode ? colors.dark : colors.light;
  const currentFontSizes = useFontSizes();
  // API and data states
  const [contentData, setContentData] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search and filter states
  const [searchValue, setSearchValue] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedContentLibrary, setSelectedContentLibrary] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // PDF Viewer state
  const [pdfViewer, setPdfViewer] = useState({ isOpen: false, fileName: '', pdfUrl: '' });

  // Filter options from API data
  const filterOptions = useMemo(() => {
    const domains = [...new Set(contentData.map(item => item.data[0]?.domain).filter(Boolean))];
    const departments = [...new Set(contentData.map(item => item.data[0]?.department).filter(Boolean))];
    const categories = [...new Set(contentData.map(item => item.data[0]?.searchedCategory).filter(Boolean))];
    const contentLibraries = [...new Set(contentData.map(item => item.data[0]?.contentLibrary).filter(Boolean))];
    const projects = [...new Set(contentData.map(item => item.project).filter(Boolean))];

    return {
      domains,
      departments,
      categories,
      contentLibraries,
      projects
    };
  }, [contentData]);

  // API Functions
  const fetchContentData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching from:', `${API_BASE_URL}/content-library`);
      console.log('Full API URL:', `${API_BASE_URL}/content-library`);
      
      // Add timeout and better error handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      // Note: In a real mobile app, you'd need to handle authentication
      // For now, using the same endpoint as the web app
      const response = await fetch(`${API_BASE_URL}/content-library`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // TODO: Add authorization header when implementing auth
          // 'Authorization': `Bearer ${accessToken}`,
        },
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      console.log('Sample content item:', result.data?.[0]);
      
      if (result.success && result.data) {
        console.log('Transforming data, original count:', result.data.length);
        
        // Transform API data to match expected format
        const transformedContent = result.data.map((content: any) => {
          console.log('Original content structure:', content);
          console.log('Files array:', content.files);
          // Extract content name from description (before the " - " separator if it exists)
          const contentName = content.description && content.description.includes(' - ') 
            ? content.description.split(' - ')[0] 
            : content.description || 'Untitled';
          
          // Extract actual description (after the " - " separator if it exists)
          const actualDescription = content.description && content.description.includes(' - ')
            ? content.description.split(' - ').slice(1).join(' - ')
            : '';

          const transformed = {
            _id: content._id,
            id: content._id,
            rfiName: contentName,
            rfiTemplateDescription: actualDescription || contentName,
            contentLibrary: content.library || 'N/A',
            project: content.project || 'N/A',
            files: content.files && content.files.length > 0 ? {
              originalName: content.files[0].originalName,
              filename: content.files[0].fileName,
              fileId: content.files[0]._id, // Use the file's _id as fileId
            } : null,
            data: [{
              id: `data-${content._id}`,
              domain: content.domain || 'N/A',
              department: content.department || 'N/A',
              searchedCategory: content.category || 'N/A',
              contentLibrary: content.library || 'N/A',
              project: content.project || 'N/A',
              agents: [],
              startDate: content.createdAt,
              completionDate: content.updatedAt,
            }],
            createdAt: content.createdAt,
            updatedAt: content.updatedAt,
            assignedRFI: {
              assignedTo: "",
              name: "",
              type: "",
              rfiName: contentName,
              status: "",
            },
          };
          
          console.log('Transformed item:', transformed.rfiName);
          console.log('Transformed files:', transformed.files);
          return transformed;
        });

        console.log('Setting content data, transformed count:', transformedContent.length);
        console.log('First item for debugging:', transformedContent[0]);
        setContentData(transformedContent);
      } else {
        console.log('API response missing success or data:', result);
        throw new Error(result.message || 'Failed to fetch content');
      }
    } catch (err) {
      console.error('Error fetching content:', err);
      console.error('Error type:', typeof err);
      console.error('Error name:', err instanceof Error ? err.name : 'Unknown');
      console.error('Error message:', err instanceof Error ? err.message : String(err));
      
      let errorMessage = 'Failed to fetch content';
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          errorMessage = 'Request timed out. Please check your connection.';
        } else if (err.message.includes('Network request failed')) {
          errorMessage = 'Network connection failed. Please check if the server is running and accessible.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
      // Fallback to empty array on error
      setContentData([]);
    } finally {
      setLoading(false);
    }
  };

  // Load content on component mount
  useEffect(() => {
    fetchContentData();
  }, []);

  // Filter and search logic
  const filteredData = useMemo(() => {
    console.log('Filtering data. contentData length:', contentData.length);
    console.log('Current filters:', { searchValue, selectedDomain, selectedDepartment, selectedCategory, selectedContentLibrary, selectedProject });
    
    const filtered = contentData.filter((item: ContentItem) => {
      // Search filter
      if (searchValue && !item.rfiName.toLowerCase().includes(searchValue.toLowerCase())) {
        return false;
      }
      
      // Domain filter
      if (selectedDomain && item.data[0]?.domain !== selectedDomain) {
        return false;
      }
      
      // Department filter
      if (selectedDepartment && item.data[0]?.department !== selectedDepartment) {
        return false;
      }
      
      // Category filter
      if (selectedCategory && item.data[0]?.searchedCategory !== selectedCategory) {
        return false;
      }
      
      // Content Library filter
      if (selectedContentLibrary && item.data[0]?.contentLibrary !== selectedContentLibrary) {
        return false;
      }
      
      // Project filter
      if (selectedProject && item.project !== selectedProject) {
        return false;
      }
      
      return true;
    });
    
    console.log('Filtered data length:', filtered.length);
    return filtered;
  }, [contentData, searchValue, selectedDomain, selectedDepartment, selectedCategory, 
      selectedContentLibrary, selectedProject]);

  // Pagination logic
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleSearch = () => {
    setCurrentPage(1);
    Alert.alert('Search', `Found ${filteredData.length} results`);
  };

  const handleReset = () => {
    setSearchValue('');
    setSelectedDomain('');
    setSelectedDepartment('');
    setSelectedCategory('');
    setSelectedContentLibrary('');
    setSelectedProject('');
    setCurrentPage(1);
    setShowAdvancedFilters(false);
  };

  const handleAskAI = (content: ContentItem) => {
    const query = `Tell me about ${content.rfiName} - ${content.rfiTemplateDescription.substring(0, 100)}...`;
    if (onNavigateToChat) {
      onNavigateToChat(query);
    } else {
      Alert.alert('Ask AI', `Opening AI chat for: ${content.rfiName}`);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchContentData();
    } catch (error) {
      console.error('Error during refresh:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleViewFile = (fileName: string, fileId?: string) => {
    let pdfUrl: string;
    
    if (fileId) {
      // Use actual file from server
      pdfUrl = `${API_BASE_URL}/content-library/file/${fileId}`;
      console.log('Opening real file:', pdfUrl);
    } else {
      // Fallback to demo PDF
      pdfUrl = getDemoPdfUrl();
      console.log('Opening demo file:', pdfUrl);
    }
    
    setPdfViewer({
      isOpen: true,
      fileName: fileName || 'Document',
      pdfUrl: pdfUrl
    });
  };

  const closePdfViewer = () => {
    setPdfViewer({ isOpen: false, fileName: '', pdfUrl: '' });
  };

  const getDemoPdfUrl = () => {
    // Use external PDF that we know works
    const pdfUrl = 'https://www.pranav.works/self/resume.pdf';
    
    // Create HTML page with PDF.js viewer for the external PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>PDF Viewer</title>
          <style>
            body { margin: 0; padding: 0; overflow: hidden; }
            iframe { width: 100%; height: 100vh; border: none; }
          </style>
        </head>
        <body>
          <iframe src="https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(pdfUrl)}" 
                  width="100%" height="100%" frameborder="0">
          </iframe>
        </body>
      </html>
    `;
    
    return `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`;
  };


  const renderContentCard = (content: ContentItem) => (
    <View key={content.id} style={{ backgroundColor: theme.surface, borderRadius: 8, borderWidth: 1, borderColor: theme.border, marginBottom: 16, padding: 16 }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '600', color: theme.text, marginBottom: 4 }}>
            {content.rfiName || 'N/A'}
          </Text>
        </View>
        
        {/* Ask AI Button */}
        <TouchableOpacity
          onPress={() => handleAskAI(content)}
          style={{ backgroundColor: theme.primary, padding: 8, borderRadius: 8 }}
        >
          <Ionicons name="chatbubble-ellipses" size={currentFontSizes.lg} color="white" />
        </TouchableOpacity>
      </View>

      {/* Description */}
      <Text style={{ color: theme.textSecondary, fontSize: currentFontSizes.sm, marginBottom: 16, lineHeight: currentFontSizes.sm * 1.4 }}>
        {content.rfiTemplateDescription || 'No description available'}
      </Text>

      {/* Details Grid */}
      <View style={{ gap: 12 }}>
        {/* First Row */}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>DOMAIN</Text>
            <Text style={{ fontSize: currentFontSizes.sm, color: theme.text }}>{content.data[0]?.domain || 'N/A'}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>DEPARTMENT</Text>
            <Text style={{ fontSize: currentFontSizes.sm, color: theme.text }}>{content.data[0]?.department || 'N/A'}</Text>
          </View>
        </View>

        {/* Second Row */}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>CATEGORY</Text>
            <Text style={{ fontSize: currentFontSizes.sm, color: theme.text }}>{content.data[0]?.searchedCategory || 'N/A'}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>PROJECT</Text>
            <Text style={{ fontSize: currentFontSizes.sm, color: theme.text }}>{content.project || 'N/A'}</Text>
          </View>
        </View>

        {/* Third Row */}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>CONTENT LIBRARY</Text>
            <Text style={{ fontSize: currentFontSizes.sm, color: theme.text }}>{content.data[0]?.contentLibrary || 'N/A'}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>FILES</Text>
            {content.files && content.files.originalName && content.files.fileId ? (
              <TouchableOpacity onPress={() => handleViewFile(content.files.originalName, content.files.fileId)}>
                <Text style={{ fontSize: currentFontSizes.sm, color: theme.primary, textDecorationLine: 'underline' }}>{content.files.originalName}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={{ fontSize: currentFontSizes.sm, color: theme.textSecondary, opacity: 0.7 }}>No files</Text>
            )}
          </View>
        </View>

        {/* Fourth Row - Dates */}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>CREATED TS</Text>
            <Text style={{ fontSize: currentFontSizes.sm, color: theme.text }}>{formatDate(content.createdAt)}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ fontSize: currentFontSizes.xs, fontWeight: '500', color: theme.textSecondary, marginBottom: 4 }}>UPDATED TS</Text>
            <Text style={{ fontSize: currentFontSizes.sm, color: theme.text }}>{formatDate(content.updatedAt)}</Text>
          </View>
        </View>
      </View>

    </View>
  );

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const handlePrevious = () => {
      setCurrentPage(Math.max(currentPage - 1, 1));
    };

    const handleNext = () => {
      setCurrentPage(Math.min(currentPage + 1, totalPages));
    };

    return (
      <View style={{ backgroundColor: theme.surface, borderRadius: 8, borderWidth: 1, borderColor: theme.border, padding: 16, marginTop: 16 }}>
        <Text style={{ fontSize: currentFontSizes.sm, color: theme.textSecondary, textAlign: 'center', marginBottom: 16 }}>
          Showing {((currentPage - 1) * itemsPerPage) + 1} to{' '}
          {Math.min(currentPage * itemsPerPage, filteredData.length)} of{' '}
          {filteredData.length} results
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <TouchableOpacity
            onPress={handlePrevious}
            disabled={currentPage === 1}
            style={{
              padding: 8, 
              borderRadius: 8, 
              borderWidth: 1,
              backgroundColor: currentPage === 1 ? theme.border : theme.surface,
              borderColor: currentPage === 1 ? theme.border : theme.primary
            }}
          >
            <Ionicons 
              name="chevron-back" 
              size={currentFontSizes.base} 
              color={currentPage === 1 ? theme.textSecondary : theme.primary} 
            />
          </TouchableOpacity>

          <Text style={{ color: theme.primary, fontWeight: '500', fontSize: currentFontSizes.base }}>{currentPage} of {totalPages}</Text>

          <TouchableOpacity
            onPress={handleNext}
            disabled={currentPage === totalPages}
            style={{
              padding: 8, 
              borderRadius: 8, 
              borderWidth: 1,
              backgroundColor: currentPage === totalPages ? theme.border : theme.surface,
              borderColor: currentPage === totalPages ? theme.border : theme.primary
            }}
          >
            <Ionicons 
              name="chevron-forward" 
              size={currentFontSizes.base} 
              color={currentPage === totalPages ? theme.textSecondary : theme.primary} 
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      
      {/* Header */}
      <View style={{ backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, paddingHorizontal: 16, paddingVertical: 16 }}>
        <Text style={{ fontSize: currentFontSizes['2xl'], fontWeight: 'bold', color: theme.text }}>Content Library</Text>
        <Text style={{ fontSize: currentFontSizes.sm, color: theme.textSecondary, marginTop: 4 }}>
          {loading ? 'Loading...' : `${filteredData.length} content items available`}
        </Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search Bar */}
        <View style={{ backgroundColor: theme.surface, marginHorizontal: 16, marginTop: 16, borderRadius: 8, borderWidth: 1, borderColor: theme.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
            <Ionicons name="search" size={currentFontSizes.lg} color={theme.textSecondary} />
            <TextInput
              style={{ flex: 1, marginLeft: 12, fontSize: currentFontSizes.base, color: theme.text }}
              placeholder="Search content..."
              placeholderTextColor={theme.textSecondary}
              value={searchValue}
              onChangeText={setSearchValue}
              onSubmitEditing={handleSearch}
            />
            {searchValue.length > 0 && (
              <TouchableOpacity onPress={() => setSearchValue('')}>
                <Ionicons name="close-circle" size={currentFontSizes.lg} color={theme.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filters Section */}
        <View style={{ backgroundColor: theme.surface, marginHorizontal: 16, marginTop: 16, borderRadius: 8, borderWidth: 1, borderColor: theme.border, padding: 16 }}>
          <Text style={{ fontSize: currentFontSizes.base, fontWeight: '600', color: theme.text, marginBottom: 16 }}>Filters</Text>
          
          <View style={{ gap: 16 }}>
            {/* Domain & Department */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <DropdownPicker
                  label="Domain"
                  value={selectedDomain}
                  onValueChange={setSelectedDomain}
                  items={[
                    { label: 'All Domains', value: '' },
                    ...filterOptions.domains.map(domain => ({ label: domain, value: domain }))
                  ]}
                  placeholder="Select Domain"
                />
              </View>
              <View style={{ flex: 1 }}>
                <DropdownPicker
                  label="Department"
                  value={selectedDepartment}
                  onValueChange={setSelectedDepartment}
                  items={[
                    { label: 'All Departments', value: '' },
                    ...filterOptions.departments.map(dept => ({ label: dept, value: dept }))
                  ]}
                  placeholder="Select Department"
                />
              </View>
            </View>

            {/* Category & Content Library */}
            <View style={{ flexDirection: 'row', gap: 8, marginVertical: 12 }}>
              <View style={{ flex: 1 }}>
                <DropdownPicker
                  label="Category"
                  value={selectedCategory}
                  onValueChange={setSelectedCategory}
                  items={[
                    { label: 'All Categories', value: '' },
                    ...filterOptions.categories.map(cat => ({ label: cat, value: cat }))
                  ]}
                  placeholder="Select Category"
                />
              </View>
              <View style={{ flex: 1 }}>
                <DropdownPicker
                  label="Content Library"
                  value={selectedContentLibrary}
                  onValueChange={setSelectedContentLibrary}
                  items={[
                    { label: 'All Libraries', value: '' },
                    ...filterOptions.contentLibraries.map(lib => ({ label: lib, value: lib }))
                  ]}
                  placeholder="Select Library"
                />
              </View>
            </View>

            {/* Project */}
            <View>
              <DropdownPicker
                label="Project"
                value={selectedProject}
                onValueChange={setSelectedProject}
                items={[
                  { label: 'All Projects', value: '' },
                  ...filterOptions.projects.map(proj => ({ label: proj, value: proj }))
                ]}
                placeholder="Select Project"
                isProject={true}
              />
            </View>
          </View>

          {/* Action Buttons */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 24 }}>
            <TouchableOpacity
              onPress={handleSearch}
              style={{ flex: 1, backgroundColor: theme.primary, paddingVertical: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="search" size={currentFontSizes.base} color="white" />
              <Text style={{ color: 'white', fontWeight: '500', marginLeft: 8, fontSize: currentFontSizes.base }}>Search</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={handleReset}
              style={{ flex: 1, borderWidth: 1, borderColor: theme.primary, paddingVertical: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="refresh" size={currentFontSizes.base} color={theme.primary} />
              <Text style={{ color: theme.primary, fontWeight: '500', marginLeft: 8, fontSize: currentFontSizes.base }}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content List */}
        <View style={{ marginHorizontal: 16, marginTop: 16 }}>
          {loading ? (
            <View style={{ backgroundColor: theme.surface, borderRadius: 8, padding: 32, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={theme.primary} />
              <Text style={{ color: theme.textSecondary, marginTop: 16, fontSize: currentFontSizes.base }}>Loading content...</Text>
            </View>
          ) : error ? (
            <View style={{ backgroundColor: theme.surface, borderRadius: 8, padding: 32, alignItems: 'center' }}>
              <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
              <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '500', color: theme.text, marginTop: 16 }}>
                Error Loading Content
              </Text>
              <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 8, fontSize: currentFontSizes.base }}>
                {error}
              </Text>
              <TouchableOpacity
                onPress={fetchContentData}
                style={{ backgroundColor: theme.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, marginTop: 16 }}
              >
                <Text style={{ color: 'white', fontWeight: '500', fontSize: currentFontSizes.base }}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : paginatedData.length > 0 ? (
            <>
              {paginatedData.map(renderContentCard)}
              {renderPagination()}
            </>
          ) : (
            <View style={{ backgroundColor: theme.surface, borderRadius: 8, padding: 32, alignItems: 'center' }}>
              <Ionicons name="document-outline" size={48} color={theme.textSecondary} />
              <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '500', color: theme.text, marginTop: 16 }}>
                No content found
              </Text>
              <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 8, fontSize: currentFontSizes.base }}>
                Try adjusting your search or filters to find what you're looking for.
              </Text>
              <TouchableOpacity
                onPress={handleReset}
                style={{ backgroundColor: theme.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, marginTop: 16 }}
              >
                <Text style={{ color: 'white', fontWeight: '500', fontSize: currentFontSizes.base }}>Clear Filters</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Bottom spacing */}
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* PDF Viewer Modal */}
      <Modal
        visible={pdfViewer.isOpen}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
          
          {/* Header */}
          <View style={{ backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '600', color: theme.text }} numberOfLines={1}>
                {pdfViewer.fileName}
              </Text>
            </View>
            <TouchableOpacity
              onPress={closePdfViewer}
              style={{ padding: 8, borderRadius: 20, backgroundColor: theme.border, marginLeft: 16 }}
            >
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          {/* PDF Content using WebView */}
          <View style={{ flex: 1 }}>
            {pdfViewer.pdfUrl ? (
              <WebView
                source={{ uri: pdfViewer.pdfUrl }}
                style={{ flex: 1 }}
                startInLoadingState={true}
                renderLoading={() => (
                  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
                    <ActivityIndicator size="large" color={theme.primary} />
                    <Text style={{ color: theme.textSecondary, marginTop: 16, fontSize: currentFontSizes.base }}>Loading PDF...</Text>
                  </View>
                )}
                onError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.warn('WebView error: ', nativeEvent);
                  console.warn('PDF URL that failed:', pdfViewer.pdfUrl);
                  Alert.alert('Error', `Failed to load PDF: ${pdfViewer.fileName}\n\nURL: ${pdfViewer.pdfUrl}\n\nThis might be because:\n• File doesn't exist on server\n• Wrong file ID\n• Server is not accessible`);
                }}
                onHttpError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.warn('WebView HTTP error: ', nativeEvent);
                  console.warn('HTTP status code:', nativeEvent.statusCode);
                  if (nativeEvent.statusCode === 404) {
                    Alert.alert('File Not Found', `The file "${pdfViewer.fileName}" was not found on the server.\n\nURL: ${pdfViewer.pdfUrl}`);
                  }
                }}
                scalesPageToFit={true}
                bounces={false}
                scrollEnabled={true}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                allowFileAccess={true}
                allowFileAccessFromFileURLs={true}
                allowUniversalAccessFromFileURLs={true}
              />
            ) : (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={{ color: theme.textSecondary, marginTop: 16, fontSize: currentFontSizes.base }}>Loading PDF...</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default ContentLibraryScreen;