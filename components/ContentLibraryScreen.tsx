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
import { useAuth } from './AuthProvider';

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

import { apiConfig, CONTENT_LIBRARY_API, checkApiHealth } from '../config/apiConfig';
import { testNetworkConnectivity, getNetworkConfig } from '../utils/networkTest';

const ContentLibraryScreen: React.FC<ContentLibraryScreenProps> = ({ onNavigateToChat }) => {
  const { isDarkMode } = useTheme();
  const theme = isDarkMode ? colors.dark : colors.light;
  const currentFontSizes = useFontSizes();
  const { getAccessToken } = useAuth();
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
      
      console.log('Fetching from:', CONTENT_LIBRARY_API);
      console.log('API Config:', apiConfig);
      console.log('Environment:', process.env.NODE_ENV, '__DEV__:', __DEV__);
      
      // Skip health check and try direct API call
      
      // Add timeout and better error handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), apiConfig.timeout);
      
      // Simple headers like the working HTML frontend
      const headers: { [key: string]: string } = {
        'Content-Type': 'application/json',
      };
      
      const response = await fetch(CONTENT_LIBRARY_API, {
        method: 'GET',
        headers,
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
          console.log('🔄 Transforming content:', content._id);
          console.log('📁 Files array length:', content.files?.length || 0);
          
          // Extract content name and description from the description field
          let contentName = 'Untitled Content';
          let actualDescription = 'No description available';
          
          if (content.description) {
            if (content.description.includes(' - ')) {
              const parts = content.description.split(' - ');
              contentName = parts[0].trim() || 'Untitled Content';
              actualDescription = parts.slice(1).join(' - ').trim() || contentName;
            } else {
              contentName = content.description.trim() || 'Untitled Content';
              actualDescription = contentName;
            }
          }

          const transformed = {
            _id: content._id,
            id: content._id,
            rfiName: contentName,
            rfiTemplateDescription: actualDescription,
            contentLibrary: content.library || 'N/A',
            project: content.project || 'N/A',
            files: (content.files && Array.isArray(content.files) && content.files.length > 0) ? {
              originalName: content.files[0].originalName || 'Unknown File',
              filename: content.files[0].fileName || '',
              fileId: content.files[0]._id || '', // Use the file's _id as fileId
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
          
          console.log('✅ Transformed item:', transformed.rfiName);
          console.log('📄 File info:', transformed.files ? `${transformed.files.originalName} (${transformed.files.fileId})` : 'No files');
          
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
          errorMessage = `Connection timed out after ${apiConfig.timeout/1000}s. Please ensure:\n• Your backend server is running on localhost:3000\n• Your phone and computer are on the same WiFi network\n• IP address ${apiConfig.baseUrl.split('//')[1]} is correct`;
        } else if (err.message.includes('Network request failed') || err.message.includes('fetch')) {
          errorMessage = `Network connection failed. Please check:\n• Backend server is running\n• Phone and computer on same WiFi\n• IP address is correct: ${apiConfig.baseUrl}`;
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

  // Network debugging function
  const testNetwork = async () => {
    try {
      Alert.alert('Testing Network', 'Running connectivity test...', [{text: 'OK'}]);
      const result = await testNetworkConnectivity();
      const config = getNetworkConfig();
      
      console.log('🔍 Network Test Results:', result);
      console.log('⚙️ Current Config:', config);
      
      Alert.alert(
        'Network Test Results', 
        `${result.message}\n\nConfig: ${config.apiBaseUrl}\nTimeout: ${config.timeout}ms`,
        [{text: 'OK'}]
      );
    } catch (error) {
      console.error('Network test error:', error);
      Alert.alert('Test Error', String(error));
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

  const handleViewFile = async (fileName: string, fileId?: string) => {
    if (!fileId) {
      // Fallback to demo PDF if no file ID
      const demoPdfUrl = getDemoPdfUrl();
      console.log('📄 No fileId, using demo PDF:', demoPdfUrl);
      
      setPdfViewer({
        isOpen: true,
        fileName: fileName || 'Demo Document',
        pdfUrl: demoPdfUrl
      });
      return;
    }

    try {
      console.log('🔗 Attempting to load real file with ID:', fileId);
      console.log('📝 File name:', fileName);

      // MOBILE PDF SOLUTION: Create different URLs for testing
      const realFileUrl = `${CONTENT_LIBRARY_API}/file/${fileId}`;
      console.log('📡 Backend file URL:', realFileUrl);

      // Try multiple approaches for mobile PDF viewing
      console.log('🧪 TESTING MOBILE PDF APPROACHES:');
      
      // Approach 1: PDF.js with real file URL
      const pdfJsUrl = `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(realFileUrl)}`;
      console.log('🎯 Approach 1 - PDF.js with real URL:', pdfJsUrl);

      // Approach 2: Google Docs Viewer (alternative)
      const googleViewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(realFileUrl)}&embedded=true`;
      console.log('🎯 Approach 2 - Google Docs Viewer:', googleViewerUrl);

      // Approach 3: Custom HTML with object/iframe fallback  
      const customViewerUrl = createCustomMobilePdfViewer(realFileUrl, fileName);
      console.log('🎯 Approach 3 - Custom mobile viewer created');

      // For now, try PDF.js first (most reliable for the demo that was working)
      let selectedUrl = pdfJsUrl;
      let approachUsed = 'PDF.js Viewer';

      // Option to try different approaches if PDF.js fails
      if (process.env.NODE_ENV === 'development') {
        // In development, you can change this to test different approaches:
        // selectedUrl = googleViewerUrl; approachUsed = 'Google Docs Viewer';
        // selectedUrl = customViewerUrl; approachUsed = 'Custom Mobile Viewer';
      }

      console.log(`✅ Using ${approachUsed} for mobile PDF viewing`);
      console.log('🔗 Final URL:', selectedUrl);

      setPdfViewer({
        isOpen: true,
        fileName: fileName || 'Document',
        pdfUrl: selectedUrl
      });

    } catch (error) {
      console.error('❌ Error preparing real file for viewing:', error);
      
      // Fallback to demo PDF on error
      const demoPdfUrl = getDemoPdfUrl();
      console.log('🔄 Falling back to demo PDF due to error');
      
      setPdfViewer({
        isOpen: true,
        fileName: fileName || 'Demo Document', 
        pdfUrl: demoPdfUrl
      });
      
      Alert.alert(
        'File Loading Issue',
        `Could not load the real file "${fileName}". Showing demo file instead.`,
        [{ text: 'OK' }]
      );
    }
  };

  // Helper function to create custom mobile PDF viewer
  const createCustomMobilePdfViewer = (fileUrl: string, fileName: string) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Mobile PDF Viewer</title>
          <style>
            body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
            .header { background: #333; color: white; padding: 10px; text-align: center; }
            .content { height: calc(100vh - 50px); }
            .pdf-embed { width: 100%; height: 100%; border: none; }
            .fallback { padding: 20px; text-align: center; color: #666; }
            .fallback a { color: #007bff; text-decoration: none; }
          </style>
        </head>
        <body>
          <div class="header">📄 ${fileName || 'Document'}</div>
          <div class="content">
            <object class="pdf-embed" data="${fileUrl}" type="application/pdf">
              <embed class="pdf-embed" src="${fileUrl}" type="application/pdf" />
              <div class="fallback">
                <p>PDF cannot be displayed in this browser.</p>
                <p><a href="${fileUrl}" target="_blank">Click here to download the PDF</a></p>
              </div>
            </object>
          </div>
        </body>
      </html>
    `;
    
    return `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`;
  };

  const closePdfViewer = () => {
    setPdfViewer({ isOpen: false, fileName: '', pdfUrl: '' });
  };


  const getDemoPdfUrl = () => {
    // Use PDF.js viewer for reliable display - this was working before
    const pdfUrl = 'https://www.pranav.works/self/resume.pdf';
    return `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(pdfUrl)}`;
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
              <TouchableOpacity onPress={() => handleViewFile(content.files?.originalName || 'Unknown File', content.files?.fileId)}>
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
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
                <TouchableOpacity
                  onPress={fetchContentData}
                  style={{ backgroundColor: theme.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
                >
                  <Text style={{ color: 'white', fontWeight: '500', fontSize: currentFontSizes.base }}>Retry</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={testNetwork}
                  style={{ backgroundColor: '#10B981', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
                >
                  <Text style={{ color: 'white', fontWeight: '500', fontSize: currentFontSizes.base }}>Test Network</Text>
                </TouchableOpacity>
              </View>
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
                Try adjusting your search or filters to find what you&apos;re looking for.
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
                    <Text style={{ color: theme.textSecondary, marginTop: 8, fontSize: currentFontSizes.xs, textAlign: 'center', opacity: 0.7 }}>
                      {pdfViewer.fileName}
                    </Text>
                  </View>
                )}
                onError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.warn('WebView error: ', nativeEvent);
                  console.warn('PDF URL that failed:', pdfViewer.pdfUrl);
                  
                  Alert.alert(
                    'Error Loading PDF', 
                    `Failed to load "${pdfViewer.fileName}"\n\nThis might be because:\n• File doesn't exist on server\n• Wrong file ID\n• Server is not accessible\n• Network connection issue`,
                    [{ text: 'Close', onPress: closePdfViewer }]
                  );
                }}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                allowFileAccess={true}
                allowFileAccessFromFileURLs={true}
                allowUniversalAccessFromFileURLs={true}
                mixedContentMode="always"
                originWhitelist={['*']}
                onLoadStart={() => {
                  console.log('🔄 WebView loading started');
                  console.log('🔗 URL being loaded:', pdfViewer.pdfUrl);
                  console.log('📱 URL type:', pdfViewer.pdfUrl.includes('mozilla.github.io') ? 'PDF.js Viewer' : 'Direct URL');
                }}
                onLoadEnd={() => {
                  console.log('✅ WebView loaded - checking if PDF displays or downloads');
                  console.log('🎯 Final loaded URL:', pdfViewer.pdfUrl);
                }}
                onMessage={(event) => {
                  console.log('📱 WebView message:', event.nativeEvent.data);
                }}
                onShouldStartLoadWithRequest={(request) => {
                  console.log('🔍 WebView navigation request:', request.url);
                  
                  // Check if this is a download attempt
                  if (request.url.includes('/content-library/file/') && !request.url.includes('mozilla.github.io')) {
                    console.log('🚫 DETECTED: Direct backend PDF URL - this might trigger download!');
                    console.log('💡 URL that might download:', request.url);
                  }
                  
                  return true;
                }}
                onHttpError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.warn('❌ HTTP Error in WebView:', nativeEvent.statusCode);
                  console.warn('🔗 URL that failed:', nativeEvent.url);
                  
                  Alert.alert(
                    'Network Error',
                    `HTTP ${nativeEvent.statusCode} error loading PDF.\n\nURL: ${nativeEvent.url}\n\nThis might be a server or network issue.`,
                    [{ text: 'Close', onPress: closePdfViewer }]
                  );
                }}
              />
            ) : (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={{ color: theme.textSecondary, marginTop: 16, fontSize: currentFontSizes.base }}>Preparing PDF...</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default ContentLibraryScreen;