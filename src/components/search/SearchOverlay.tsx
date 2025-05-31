
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Clock, MapPin } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SearchOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSearchSubmit: (location: string) => void; // Callback to update location in parent
}

const MOCK_SUGGESTIONS = [
  "New York, NY",
  "London, UK",
  "Paris, France",
  "Tokyo, Japan",
  "Berlin, Germany",
  "San Francisco, CA",
  "Sydney, AU",
  "Moscow, RU",
  "Delhi, India",
  "Mumbai, India",
  "Bangalore, India",
  "Los Angeles, CA",
  "Chicago, IL",
  "Toronto, Canada"
];

export function SearchOverlay({ open, onOpenChange, onSearchSubmit }: SearchOverlayProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const storedSearches = localStorage.getItem('weatherwise_recent_searches');
    if (storedSearches) {
      setRecentSearches(JSON.parse(storedSearches));
    }
  }, []);

  useEffect(() => {
    if (searchTerm.trim()) {
      const lowerSearchTerm = searchTerm.toLowerCase().trim();
      setFilteredSuggestions(
        MOCK_SUGGESTIONS.filter(s => s.toLowerCase().includes(lowerSearchTerm))
      );
    } else {
      setFilteredSuggestions([]); // Clear suggestions if search term is empty or only whitespace
    }
  }, [searchTerm]);

  const handleSearch = (location: string) => {
    if (!location.trim()) return;

    const lowerLocation = location.toLowerCase().trim();
    const updatedSearches = [location, ...recentSearches.filter(s => s.toLowerCase().trim() !== lowerLocation)].slice(0, 5);
    setRecentSearches(updatedSearches);
    localStorage.setItem('weatherwise_recent_searches', JSON.stringify(updatedSearches));
    
    onSearchSubmit(location); // Call parent callback
    onOpenChange(false); // Close overlay
    setSearchTerm(''); // Reset search term
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px] p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl">Search Location</DialogTitle>
          <DialogDescription>Find weather forecasts for any city.</DialogDescription>
        </DialogHeader>
        <div className="p-6 pt-0">
          <form onSubmit={(e) => { e.preventDefault(); handleSearch(searchTerm); }}>
            <div className="flex items-center space-x-2 mb-4">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="E.g., 'San Francisco' or zip code"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
                aria-label="Search location input"
              />
               <Button type="submit" variant="outline" size="sm" disabled={!searchTerm.trim()}>Search</Button>
            </div>
          </form>

          <ScrollArea className="h-[300px]">
            {/* Case 1: User is typing and there are suggestions */}
            {searchTerm.trim() && filteredSuggestions.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Suggestions</h3>
                <ul className="space-y-1">
                  {filteredSuggestions.map((suggestion, index) => (
                    <li key={`sugg-${index}`}>
                      <Button variant="ghost" className="w-full justify-start" onClick={() => handleSearch(suggestion)}>
                        <MapPin className="h-4 w-4 mr-2 text-primary" /> {suggestion}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Case 2: User is typing but no suggestions found */}
            {searchTerm.trim() && filteredSuggestions.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No suggestions found for &quot;{searchTerm}&quot;.
              </p>
            )}

            {/* Case 3: Input is empty and there are recent searches */}
            {!searchTerm.trim() && recentSearches.length > 0 && (
               <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Recent Searches</h3>
                <ul className="space-y-1">
                  {recentSearches.map((search, index) => (
                    <li key={`recent-${index}`}>
                      <Button variant="ghost" className="w-full justify-start" onClick={() => handleSearch(search)}>
                        <Clock className="h-4 w-4 mr-2" /> {search}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Case 4: Input is empty and no recent searches */}
            {!searchTerm.trim() && recentSearches.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No recent searches. Start typing to find a location.</p>
             )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
